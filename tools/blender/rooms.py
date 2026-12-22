"""The garage (three widths, one per bay) and the test cell, built as shapes and lit by Cycles, then written to models/room-*.bin
with one floor light picture each (tex/rl-*.jpg). src/vis/room.js reads them. Needs `pip install bpy pillow numpy` on Python 3.11.

    python rooms.py [shop0 shop1 shop2 cell]       bake them
    python rooms.py shop0 cell --mirror            the reflection pictures (tex/env-workshop.jpg, env-testcell.jpg)
    python rooms.py shop0 --look [--up]            a few test renders in /tmp, nothing else written (--up: with the bought machines)

What the game still draws itself: the engine and its stand, the sign, the posters, the banners and the picture on every screen.
Everything here has a group name; the game hides a group when the player does not own it (UP_* below) or when something they
bought stands in its place (drums, hoist).
"""
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from roomlib import B3, Mat, Room, at, material, mesh, reset, visible  # noqa: E402

PI = math.pi
D = 70.0
ROOMS = {"shop0": (70.0, 30.0, 0), "shop1": (88.0, 34.0, 1), "shop2": (108.0, 38.0, 2), "cell": (70.0, 30.0, -1), "trophy": (84.0, 30.24, -1)}

# paints and metals: colour, roughness, metal
CLAY = Mat(0xB9593A, 0.42)
CLAYD = Mat(0x94472E, 0.5)
STEEL = Mat(0x8E9194, 0.38, 0.9)
DSTEEL = Mat(0x4A4D51, 0.5, 0.8)
CHROME = Mat(0xC9CCCF, 0.18, 1.0)
IRON = Mat(0x36383B, 0.62, 0.6)
GREY = Mat(0x5B6066, 0.5)
LGREY = Mat(0x9AA0A3, 0.5)
DARK = Mat(0x26282B, 0.55)
BLACK = Mat(0x141517, 0.6)
RUBBER = Mat(0x1A1B1C, 0.88)
BLUE = Mat(0x24507C, 0.45)
GREENM = Mat(0x4E6F5C, 0.45)           # machine-tool green
WHITE = Mat(0xC9C7BF, 0.5)
CREAM = Mat(0xB9B2A2, 0.75)
RED = Mat(0xA32A1E, 0.42)
YEL = Mat(0xC79A2C, 0.5)
BRASS = Mat(0xB08D4C, 0.32, 0.9)
COPPER = Mat(0xB46F4A, 0.35, 0.9)
WOODS = [Mat(h, 0.68) for h in (0x8A6440, 0x7A5636, 0x94704A, 0x6F4E31, 0x85603C)]
CARD = Mat(0xA88256, 0.92)
CARDD = Mat(0x8F6C45, 0.92)
TAPE = Mat(0xC0A070, 0.5)
PAPER = Mat(0xD8D5CC, 0.8)
ROOF = Mat(0x74787B, 0.7)
TRUSS = Mat(0x454D53, 0.55)            # the steelwork
WALLLO = Mat(0x4A5257, 0.62)
WALLHI = Mat(0xA9A293, 0.72)
CELLHI = Mat(0xB9BEC0, 0.6)
CELLLO = Mat(0x2F4152, 0.55)
FOAM = Mat(0x2B2E31, 0.95)
GALV = Mat(0x9CA1A3, 0.48, 0.7)
FROST = Mat(0xDDE8F2, 0.35, 0.0, 0.42, 0xCFE2FF)     # frosted panes: daylight
TUBE = Mat(0xFFFFFF, 0.4, 0.0, 1.0, 0xFFEBCF)       # warm white LED
TUBEC = Mat(0xFFFFFF, 0.4, 0.0, 1.0, 0xEAF3FF)      # cool white
BULB = Mat(0xFFFFFF, 0.4, 0.0, 1.0, 0xFFC98A)
EXIT = Mat(0xFFFFFF, 0.5, 0.0, 0.35, 0x4FE08A)
SCRB = Mat(0x0B1420, 0.2, 0.0, 0.28, 0x4E9BE0)
SCRG = Mat(0x0B1A12, 0.2, 0.0, 0.25, 0x55D28C)
SCRA = Mat(0x1C1206, 0.2, 0.0, 0.3, 0xF2A23C)
LEDG = Mat(0x0F2015, 0.3, 0.0, 0.8, 0x4CF08A)
LEDR = Mat(0x200F0F, 0.3, 0.0, 0.8, 0xFF5A3C)
LEDA = Mat(0x201A0F, 0.3, 0.0, 0.8, 0xFFB43C)
# how bright each glowing thing is in the bake (watts per area, relative)
POWER = {id(FROST): 5.0, id(TUBE): 34.0, id(TUBEC): 30.0, id(BULB): 60.0, id(EXIT): 1.5}


def shade(m, k):
    q = Mat(0, m.rough, m.metal); q.rgb = np.clip(m.rgb * k, 0, 1); return q


# ------------------------------------------------------------------ the shell
def shell(R, W, H, bay, cell):
    R.group = "wall"
    st = 1.6
    lo, hi = (CELLLO, CELLHI) if cell else (WALLLO, WALLHI)
    y0 = 7.0 if cell else 9.0
    sides = [(W, 0, -D / 2 + 0.6, 0.0), (D, -W / 2 + 0.6, 0, PI / 2), (D, W / 2 - 0.6, 0, -PI / 2), (W, 0, D / 2 - 0.6, PI)]
    for w, x, z, ry in sides:
        R.sheet(lo, w, y0, st, x, y0 / 2, z, ry)
        R.sheet(hi, w, H - y0 - 1.0, st, x, y0 + 1.0 + (H - y0 - 1.0) / 2, z, ry)
        R.sheet(BLUE if cell else CLAY, w, 1.0, st, x, y0 + 0.5, z, ry)
    R.group = "base"
    R.sheet(ROOF if not cell else CELLHI, W, D, 3.5, 0, H - 0.4, 0, 0, PI / 2)
    # a kick strip along the floor
    for w, x, z, ry in sides:
        s = 1 if ry == 0 else -1
        if ry in (0.0, PI):
            R.box(DARK, w - 1.2, 0.7, 0.16, x, 0.35, z + 0.08 * s, r=0.03, skip="-y")
        else:
            R.box(DARK, 0.16, 0.7, w - 1.2, x + (0.08 if x < 0 else -0.08), 0.35, 0, r=0.03, skip="-y")


def hbeam(R, mat, L, b, h, x, y, z, ry=0.0, up=False):
    """a rolled H section: two flanges and a web. up: a column"""
    R.push(at(x, y, z, ry, 0, PI / 2 if up else 0))
    t = 0.14
    for s in (-1, 1):
        R.box(mat, L, t, b, 0, s * (h - t) / 2, 0, r=0.03)
    R.box(mat, L, h - 2 * t, 0.12, 0, 0, 0, r=0.0, skip="+y-y")
    R.pop()


def steelwork(R, W, H, bay):
    R.group = "base"
    for sx in (-1, 1):                                 # clear of the posters and the tool board
        for z in (-D / 2 + 1.7, *((-21.3, 5.5) if sx > 0 else (-24.6, 24.8)), D / 2 - 1.7):
            hbeam(R, TRUSS, H - 1.0, 1.5, 1.7, sx * (W / 2 - 1.5), (H - 1.0) / 2, z, PI / 2, up=True)
            R.box(DSTEEL, 2.3, 0.2, 2.3, sx * (W / 2 - 1.5), 0.1, z, r=0.04, skip="-y")
            for a in (-0.8, 0.8):
                for b in (-0.8, 0.8):
                    R.cyl(STEEL, 0.13, 0.16, sx * (W / 2 - 1.5) + a, 0.27, z + b, 6)
    # open web joists across, a purlin line each side
    for z in (-D / 2 + 1.7, -22.0, -11.0, 0.0, 11.0, 22.0, D / 2 - 1.7):
        y1, y0 = H - 0.9, H - 3.0
        R.box(TRUSS, W - 1.6, 0.3, 0.55, 0, y1, z, r=0.03)
        R.box(TRUSS, W - 5.0, 0.3, 0.55, 0, y0, z, r=0.03)
        n = int(W / 5.2); dx = (W - 5.0) / n
        for i in range(n):
            xa = -(W - 5.0) / 2 + i * dx
            L = math.hypot(dx / 2, y1 - y0)
            for s, xm in ((1, xa + dx / 4), (-1, xa + dx * 0.75)):
                R.box(TRUSS, L, 0.17, 0.17, xm, (y0 + y1) / 2, z, r=0.0, rz=s * math.atan2(y1 - y0, dx / 2), skip="+x-x")
    for x in np.linspace(-W / 2 + 6, W / 2 - 6, 6 + 2 * max(bay, 0)):
        R.box(GALV, 0.35, 0.3, D - 1.4, x, H - 0.62, 0, r=0.0, skip="+y")
    # sprinkler main, conduit and a spiral duct
    R.cyl(RED, 0.28, D - 2, W * 0.36, H - 3.7, 0, 10, lying="z")
    for z in (-24, -8, 8, 24):
        R.cyl(RED, 0.16, 0.7, W * 0.36, H - 4.1, z, 8); R.cyl(BRASS, 0.22, 0.2, W * 0.36, H - 4.5, z, 8)
    R.cyl(GALV, 1.7, D - 8, -W * 0.40, H - 5.2, 0, 22, lying="z")
    for z in range(-30, 31, 6):
        R.cyl(GALV, 1.78, 0.25, -W * 0.40, H - 5.2, z, 22, lying="z")
    for z in (-15, 9):
        R.box(DARK, 0.2, 1.4, 3.2, -W * 0.40 + 1.66, H - 5.2, z, r=0.05)
        for k in range(4):
            R.box(GALV, 0.12, 0.16, 3.0, -W * 0.40 + 1.8, H - 5.7 + k * 0.33, z, r=0.0, rz=0.6)
    # wall conduit and boxes
    for x, z, ry in ((-W / 2 + 0.75, 28.5, PI / 2), (-W * 0.34, -D / 2 + 0.75, 0.0)):
        R.push(at(x, 0, z, ry))
        R.cyl(GALV, 0.11, H - 6.2, 0, (H - 6.2) / 2 + 5.6, 0.1, 8)
        R.box(GALV, 0.9, 1.4, 0.45, 0, 5.0, 0.15, r=0.06)
        for s in (-0.3, 0.3):
            R.box(BLACK, 0.42, 0.42, 0.06, 0, 5.0 + s, 0.38, r=0.02)
        R.pop()


def strip_light(R, x, y, z, L, lens=TUBE, w=1.7):
    R.push(at(x, y, z))
    R.box(LGREY, w * 0.62, 0.45, L, 0, 0.42, 0, r=0.06)
    R.box(WHITE, w, 0.16, L, 0, 0.14, 0, r=0.04, skip="-y")
    for s in (-1, 1):
        R.box(WHITE, 0.08, 0.34, L, s * w * 0.5, 0.0, 0, r=0.0)
        R.box(LGREY, w, 0.5, 0.14, 0, 0.1, s * L / 2, r=0.03)
    for s in (-0.33, 0.33):
        R.box(lens, 0.36, 0.2, L - 0.4, s * w * 0.75, -0.04, 0, r=0.07, skip="+y")
    for s in (-1, 1):
        for e in (-0.4, 0.4):
            R.cyl(DSTEEL, 0.035, 1.6, e, 1.4, s * L * 0.36, 5, caps=False)
    R.pop()


def panes(R, w, n, h, y, mull=0.18, frame=None):
    """a row of n frosted panes in a panel of the door being built (front face at z = 0)"""
    pw = w / n
    for i in range(n):
        x = -w / 2 + pw * (i + 0.5)
        R.box(frame or DARK, pw - 0.5, h, 0.1, x, y, 0.06, r=0.05, skip="-z")
        R.quad(FROST, pw - 0.8, h - 0.3, x, y, 0.125)


def rollup_door(R, W, H):
    """the slatted door in the back wall"""
    w, h = min(26.0, W * 0.36), H * 0.62
    R.group = "base"
    R.push(at(W * 0.22, 0, -D / 2 + 0.75))
    slat = 1.05
    n = int((h - 1.2) / slat)
    for i in range(n):
        y = 1.15 + slat * (i + 0.5)
        if i in (6, 7):
            R.box(GALV, w, slat, 0.2, 0, y, 0, r=0.02, cut=6)
            if i == 6:
                panes(R, w * 0.8, 6, 1.5, y + slat / 2)
                R.box(GALV, 0.01, 0.01, 0.01)
            continue
        # a curled slat: a shallow curve, flat enough for four strips
        a = [(0.0, -0.5), (0.24, -0.3), (0.30, 0.0), (0.24, 0.3), (0.0, 0.5)]
        for (z0, t0), (z1, t1) in zip(a, a[1:]):
            m = shade(GALV, 0.72 + 0.09 * ((i * 7) % 3))
            nn = np.array([0, z0 - z1, (t1 - t0) * slat]); nn /= np.linalg.norm(nn)
            k = int(w / 2.6)
            V = [(-w / 2 + w * q / k, y + (t0 if e == 0 else t1) * slat, z0 if e == 0 else z1) for q in range(k + 1) for e in (0, 1)]
            T = []
            for q in range(k):
                T += [(2 * q, 2 * q + 2, 2 * q + 3), (2 * q, 2 * q + 3, 2 * q + 1)]
            R.add(V, [nn] * len(V), T, m)
    R.box(DSTEEL, w, 0.9, 0.5, 0, 0.7, 0.1, r=0.08); R.box(RUBBER, w, 0.35, 0.35, 0, 0.17, 0.1, r=0.1)
    for s in (-1, 1):
        R.box(DSTEEL, 1.0, h + 0.4, 1.0, s * (w / 2 + 0.4), h / 2, 0.1, r=0.06)
        for k in range(5):
            R.box(YEL if k % 2 else BLACK, 1.06, 0.9, 1.06, s * (w / 2 + 0.4), 0.45 + 0.9 * k, 0.1, r=0.04)
    R.box(DSTEEL, w + 2.4, 2.2, 2.0, 0, h + 0.9, 0.5, r=0.15)
    R.cyl(GREY, 0.8, 1.8, w / 2 + 2.0, h + 0.9, 0.8, 14, lying="x")
    # its push-button box and a bollard each side
    R.box(YEL, 0.8, 1.7, 0.5, w / 2 + 2.3, 6.2, 0.1, r=0.1)
    for k, m in enumerate((RED, BLACK, GREENM)):
        R.cyl(m, 0.2, 0.2, w / 2 + 2.3, 5.75 + 0.45 * k, 0.4, 10, lying="z")
    for s in (-1, 1):
        R.lathe(YEL, [(0, 4.6), (0.5, 4.5), (0.72, 4.15), (0.75, 3.8), (0.75, 0)], 16, s * (w / 2 + 1.9), 0, 1.9)
        R.cyl(BLACK, 0.77, 0.7, s * (w / 2 + 1.9), 3.3, 1.9, 16, caps=False)
    R.pop()


def front_wall(R, W, H):
    """behind the opening camera: the daylight door, a man door, the panel board"""
    R.group = "base"
    w, h = min(40.0, W * 0.5), H * 0.66
    R.push(at(-W * 0.10, 0, D / 2 - 0.8, PI))
    rows = 5
    ph = h / rows
    for i in range(rows):
        y = ph * (i + 0.5)
        if i in (2, 3):
            R.box(DARK, w, ph - 0.06, 0.3, 0, y, 0, r=0.05, skip="-z")
            R.push(at(0, 0, 0.14)); panes(R, w - 0.6, 7, ph - 0.8, y); R.pop()
        else:
            n = 7
            R.box(CREAM, w, ph - 0.06, 0.3, 0, y, 0, r=0.05, skip="-z")
            for k in range(n):
                R.box(shade(CREAM, 0.94), w / n - 0.9, ph - 1.1, 0.12, -w / 2 + w / n * (k + 0.5), y, 0.18, r=0.05, skip="-z")
    for s in (-1, 1):
        R.box(DSTEEL, 0.9, h + 0.6, 1.0, s * (w / 2 + 0.4), h / 2, 0.1, r=0.05)
        R.cyl(GALV, 0.22, 24, s * (w / 2 - 0.2), h + 1.6, 12.4, 8, lying="z")
    R.box(DSTEEL, w + 1.8, 1.2, 1.0, 0, h + 0.5, 0.1, r=0.06)
    R.box(RUBBER, w, 0.3, 0.4, 0, 0.15, 0.05, r=0.08)
    R.pop()
    # man door and exit sign
    dx = W * 0.5 - 9.5
    R.push(at(dx, 0, D / 2 - 0.8, PI))
    R.box(DSTEEL, 8.6, 18.4, 0.5, 0, 9.2, 0, r=0.08); R.box(GREY, 7.6, 17.6, 0.3, 0, 8.9, 0.22, r=0.06)
    R.box(DARK, 2.2, 5.0, 0.12, 1.6, 12.6, 0.4, r=0.05); R.quad(FROST, 1.8, 4.6, 1.6, 12.6, 0.47)
    R.box(STEEL, 6.4, 0.5, 0.5, 0, 8.6, 0.65, r=0.1)
    R.box(STEEL, 7.4, 2.0, 0.06, 0, 1.3, 0.4, r=0.02)
    R.box(BLACK, 4.2, 1.7, 0.5, 0, 20.2, 0.1, r=0.08); R.quad(EXIT, 3.8, 1.3, 0, 20.2, 0.36)
    R.pop()
    # panel board, disconnect, conduit
    R.push(at(W * 0.22, 0, D / 2 - 0.75, PI))
    for x, w1, h1, y in ((0, 4.2, 8.0, 11.5), (4.2, 2.4, 3.6, 13.5)):
        R.box(LGREY, w1, h1, 1.0, x, y, 0.3, r=0.08); R.box(LGREY, w1 - 0.5, h1 - 0.5, 0.12, x, y, 0.85, r=0.05)
        R.box(BLACK, 0.3, 0.9, 0.2, x - w1 * 0.36, y, 0.98, r=0.05)
        R.cyl(GALV, 0.22, H - y - h1 / 2 - 2, x, (H + y + h1 / 2 - 2) / 2, 0.2, 8)
    R.box(RED, 0.4, 1.6, 0.4, 5.7, 13.6, 0.6, r=0.08)
    R.pop()


# ------------------------------------------------------------------ furniture
def chest(R, x, z, ry=0.0):
    """a roll cab with a top box: 7.2 wide, 5.6 deep, its top at 15.6"""
    R.push(at(x, 0, z, ry))
    w, d = 7.2, 5.4
    for sx in (-1, 1):
        for sz in (-1, 1):
            caster(R, sx * (w / 2 - 0.8), sz * (d / 2 - 0.8), 0.55)
    R.box(CLAY, w, 10.2, d, 0, 6.5, 0, r=0.18)
    R.box(DARK, w - 0.5, 9.7, 0.1, 0, 6.5, d / 2 + 0.0, r=0.02)
    y = 1.75
    for dh in (2.5, 1.9, 1.5, 1.5, 1.1, 0.95):
        for sx, dw in (((0, w - 0.7),) if dh > 1.6 else ((-1.55, w / 2 - 0.1), (1.9, w / 2 - 0.85))):
            R.box(CLAY, dw, dh - 0.1, 0.2, sx, y + dh / 2, d / 2 + 0.08, r=0.06, skip="-z")
            R.box(CHROME, dw - 0.3, 0.16, 0.2, sx, y + dh - 0.18, d / 2 + 0.24, r=0.05, skip="-z")
            if dh > 1.6:
                R.box(BLACK, 1.5, 0.45, 0.03, sx - dw / 2 + 1.1, y + dh * 0.42, d / 2 + 0.19, r=0.0, skip="-z")
        y += dh
    R.cyl(CHROME, 0.14, 3.6, w / 2 + 0.45, 8.6, 0, 10, lying="z")
    for s in (-1, 1):
        R.box(CHROME, 0.5, 0.24, 0.2, w / 2 + 0.22, 8.6, s * 1.7, r=0.05)
    R.box(WOODS[1], w + 0.4, 0.4, d + 0.3, 0, 11.8, 0, r=0.1)
    # top box
    R.box(CLAY, w - 0.5, 3.6, d - 1.1, 0, 13.8, -0.3, r=0.16)
    R.box(DARK, w - 0.9, 2.3, 0.08, 0, 13.3, d / 2 - 0.86, r=0.0)
    for k in range(3):
        for sx in (-1, 1):
            R.box(CLAY, w / 2 - 0.65, 0.68, 0.16, sx * (w / 4 - 0.17), 12.55 + 0.75 * k, d / 2 - 0.78, r=0.05, skip="-z")
            R.box(CHROME, w / 2 - 0.95, 0.12, 0.16, sx * (w / 4 - 0.17), 12.79 + 0.75 * k, d / 2 - 0.65, r=0.04, skip="-z")
    R.box(CLAYD, w - 0.4, 0.5, d - 1.0, 0, 15.45, -0.3, r=0.16)
    R.box(CHROME, 0.9, 0.5, 0.14, 0, 14.9, d / 2 - 0.8, r=0.04)
    R.lathe(RUBBER, [(0.0, 0.5), (1.1, 0.48), (1.3, 0.3), (1.2, 0.0)], 18, 1.6, 15.7, -0.6)      # a parts dish on top
    R.box(RED, 1.8, 0.14, 1.4, -1.6, 15.8, 0.1, r=0.05, ry=0.5); R.box(RED, 1.3, 0.16, 1.2, -1.5, 15.92, 0.0, r=0.05, ry=-0.2)
    R.pop()


def caster(R, x, z, r=0.5, plate=True):
    R.cyl(RUBBER, r, r * 0.62, x, r, z, 16, lying="z", bev=0.12)
    R.cyl(LGREY, r * 0.45, r * 0.68, x, r, z, 10, lying="z")
    for s in (-1, 1):
        R.box(STEEL, r * 0.8, r * 1.25, 0.06, x + r * 0.1, r * 1.5, z + s * r * 0.44, r=0.0)
    R.box(STEEL, r * 1.7, 0.1, r * 1.5, x, r * 2.15, z, r=0.02)


def bench(R, W):
    """the long bench on the right wall: laminated top at 9.05, drawers, a vice, a grinder, a lit shelf above"""
    x, z0, L = W / 2 - 7.0, -8.0, 26.0
    R.push(at(x, 0, z0))
    n = 7
    for i in range(n):                                # laminated top
        for k in range(3):
            l = L / 3
            R.box(WOODS[(i * 3 + k * 2) % 5], 4.4 / n, 0.8, l, -2.2 + 4.4 / n * (i + 0.5), 8.65, -L / 2 + l * (k + 0.5), r=0.02, cut=2.6)
    R.box(DSTEEL, 0.12, 0.7, L, -2.24, 8.6, 0, r=0.03)
    for z in (-12.2, -4.2, 4.2, 12.2):                # frame
        for sx in (-1.9, 1.9):
            R.box(GREY, 0.45, 8.2, 0.45, sx, 4.15, z, r=0.05)
        R.box(GREY, 3.6, 0.4, 0.4, 0, 7.9, z, r=0.04)
    for sx in (-1.9, 1.9):
        R.box(GREY, 0.4, 0.5, L - 1.4, sx, 7.95, 0, r=0.04); R.box(GREY, 0.4, 0.4, L - 1.4, sx, 1.6, 0, r=0.04)
    R.box(DSTEEL, 3.9, 0.12, L - 1.2, 0, 1.85, 0, r=0.02)            # the low shelf and what is on it
    # two banks of drawers
    for zc in (-8.2, 8.2):
        R.box(DARK, 3.7, 5.6, 7.2, 0.1, 4.95, zc, r=0.08)
        y = 2.3
        for dh in (2.0, 1.6, 1.0, 0.8):
            R.box(CLAY, 0.18, dh - 0.12, 6.9, -1.82, y + dh / 2, zc, r=0.05)
            R.box(CHROME, 0.2, 0.14, 6.4, -1.98, y + dh - 0.24, zc, r=0.04)
            y += dh
    tote(R, 0.2, 1.9, -2.2, 0.0, BLUE, 3.0, 2.0, 2.4); tote(R, 0.2, 1.9, 1.0, 0.0, DARK, 3.0, 2.4, 2.8)
    # vice
    R.push(at(-0.9, 9.05, -9.6))
    R.cyl(BLUE, 1.15, 0.35, 0, 0.17, 0, 18); R.cyl(BLUE, 0.8, 0.5, 0, 0.55, 0, 16, r2=1.0)
    R.box(BLUE, 1.6, 1.0, 1.5, 0.35, 1.25, 0, r=0.18); R.box(BLUE, 0.7, 1.35, 1.7, 0.1, 1.75, 0, r=0.12)
    R.box(BLUE, 1.7, 0.7, 0.9, -1.2, 1.2, 0, r=0.12); R.box(BLUE, 0.65, 1.35, 1.7, -1.35, 1.75, 0, r=0.12)
    R.box(STEEL, 0.14, 0.45, 1.7, -0.3, 2.15, 0, r=0.03); R.box(STEEL, 0.14, 0.45, 1.7, -0.97, 2.15, 0, r=0.03)
    R.cyl(STEEL, 0.2, 1.2, -2.3, 1.2, 0, 10, lying="x"); R.cyl(CHROME, 0.09, 2.3, -2.7, 1.2, 0, 8, lying="z")
    R.pop()
    # bench grinder
    R.push(at(0.2, 9.05, 10.2))
    R.box(GREENM, 1.2, 0.6, 1.8, 0, 0.3, 0, r=0.08); R.cyl(GREENM, 0.72, 2.0, 0, 1.4, 0, 18, lying="z")
    for s in (-1, 1):
        R.cyl(DARK, 1.05, 0.75, 0, 1.45, s * 1.75, 20, lying="z"); R.cyl(LGREY, 0.95, 0.5, -0.18, 1.4, s * 1.75, 20, lying="z")
        R.box(STEEL, 0.8, 0.08, 0.7, -1.2, 0.95, s * 1.75, r=0.0)
    R.pop()
    # a hand toolbox, parts washer tray, tins, a mug, a coil of wire, rags
    R.push(at(0.4, 9.05, 3.4))
    R.box(RED, 2.3, 1.7, 4.8, 0, 0.85, 0, r=0.1); R.box(RED, 2.4, 0.4, 4.9, 0, 1.85, 0, r=0.14)
    R.cyl(CHROME, 0.1, 2.2, 0, 2.6, 0, 8, lying="z")
    for s in (-1, 1):
        R.box(CHROME, 0.14, 0.5, 0.14, 0, 2.35, s * 1.05, r=0.0); R.box(CHROME, 0.1, 0.5, 0.5, -1.2, 1.6, s * 1.5, r=0.03)
    R.pop()
    R.box(STEEL, 2.2, 0.3, 3.0, -0.2, 9.2, -5.4, r=0.05)
    for k in range(5):                                # pistons and rods laid out on the tray
        R.cyl(LGREY, 0.38, 0.5, -0.8 + 0.6 * (k % 3), 9.6, -6.2 + 0.85 * (k // 3) + 0.2 * (k % 2), 14)
    for k, m in enumerate((YEL, RED, BLUE, WHITE)):
        R.cyl(m, 0.34, 1.1 + 0.2 * (k % 2), 1.4, 9.6 + 0.1 * (k % 2), -3.6 + 0.85 * k, 12); R.cyl(CHROME, 0.3, 0.08, 1.4, 10.18 + 0.2 * (k % 2), -3.6 + 0.85 * k, 12)
    R.lathe(CREAM, [(0.30, 0.02), (0.33, 0.75), (0.38, 0.78), (0.38, 0.0)], 14, -1.3, 9.05, 0.0)
    R.box(RED, 1.9, 0.12, 1.4, -1.0, 9.12, 6.9, r=0.05, ry=0.3); R.box(RED, 1.2, 0.14, 1.1, -0.9, 9.24, 6.8, r=0.05, ry=-0.4)
    R.lathe(COPPER, [(0.5, 0.0), (0.72, 0.0), (0.72, 0.42), (0.5, 0.42), (0.5, 0.0)], 18, 1.0, 9.05, 7.2)
    # under-shelf light over the bench
    R.box(DSTEEL, 2.2, 0.22, 23.0, 5.0, 23.3, 0, r=0.05, cut=4)
    for s in (-9, 0, 9):
        R.box(DSTEEL, 2.0, 1.4, 0.14, 5.1, 22.6, s, r=0.0)
    R.box(TUBE, 0.5, 0.16, 21.0, 4.4, 23.12, 0, r=0.04, skip="+y")
    for k in range(11):                               # tins, spray cans and boxes along the shelf
        z = -10.3 + k * 2.0
        m = (CARD, YEL, BLUE, RED, WHITE, DARK)[(k * 5) % 6]
        if k % 3 == 0:
            R.box(m, 1.5, 1.5, 1.7, 5.0, 24.2, z, r=0.04)
        else:
            for q in (-0.45, 0.45):
                R.cyl(m, 0.36, 1.6, 4.9, 24.25, z + q, 12); R.cyl(BLACK, 0.18, 0.25, 4.9, 25.15, z + q, 8)
    R.pop()


def tote(R, x, y, z, ry, m, w, h, d, full=True):
    """an open stacking bin"""
    R.push(at(x, y, z, ry))
    t = 0.12
    R.box(m, w, t, d, 0, t / 2, 0, r=0.02)
    for s in (-1, 1):
        R.box(m, w, h, t, 0, h / 2, s * (d / 2 - t / 2), r=0.03); R.box(m, t, h, d, s * (w / 2 - t / 2), h / 2, 0, r=0.03)
        R.box(m, w + 0.16, 0.16, 0.2, 0, h - 0.08, s * d / 2, r=0.03); R.box(m, 0.2, 0.16, d + 0.16, s * w / 2, h - 0.08, 0, r=0.03)
    if full:
        R.box(DSTEEL, w - 0.3, 0.1, d - 0.3, 0, h * 0.72, 0, r=0.0, skip="-y")
        for k in range(4):
            R.cyl(STEEL if k % 2 else LGREY, 0.34, 0.6, -w * 0.28 + 0.56 * w * (k % 2), h * 0.8, -d * 0.25 + 0.5 * d * (k // 2), 10, lying="xz"[k % 2])
    R.pop()


def carton(R, x, y, z, w, h, d, ry=0.0, dark=False):
    m = CARDD if dark else CARD
    R.push(at(x, y + h / 2, z, ry))
    R.box(m, w, h, d, r=0.04, skip="-y")
    R.box(TAPE, 0.42, 0.02, d + 0.02, 0, h / 2 + 0.005, 0, r=0.0, skip="-y"); R.box(TAPE, 0.42, h * 0.3, 0.02, 0, h * 0.36, d / 2 + 0.005, r=0.0, skip="-z")
    R.box(PAPER, w * 0.32, h * 0.3, 0.02, -w * 0.25, -h * 0.1, d / 2 + 0.008, r=0.0, skip="-z")
    R.pop()


def engine_block(R, x, y, z, ry, m):
    """a bare short block waiting its turn on the shelf"""
    R.push(at(x, y, z, ry))
    R.box(m, 2.2, 1.9, 3.6, 0, 1.25, 0, r=0.12); R.box(m, 2.6, 0.4, 3.8, 0, 0.3, 0, r=0.08)
    for k in range(4):
        R.cyl(BLACK, 0.36, 0.04, 0, 2.22, -1.3 + 0.87 * k, 14); R.cyl(shade(m, 1.3), 0.44, 0.03, 0, 2.21, -1.3 + 0.87 * k, 14)
        R.cyl(DSTEEL, 0.2, 0.08, 1.12, 1.3, -1.3 + 0.87 * k, 10, lying="x")
    R.pop()


def racking(R, W):
    """pallet style shelving on the right wall, z 8 to 24"""
    x, z0, z1 = W / 2 - 3.4, 8.0, 24.0
    ys = [3.7, 8.9, 14.1, 19.3]
    for z in (z0, z1):
        for sx in (-2.2, 2.2):
            R.box(BLUE, 0.4, 20.6, 0.4, x + sx, 10.3, z, r=0.04)
            for k in range(9):
                R.box(BLACK, 0.42, 0.3, 0.12, x + sx, 1.8 + 2.1 * k, z, r=0.0)
        for k in range(4):
            R.box(BLUE, 5.6, 0.16, 0.16, x, 3.6 + 4.6 * k, z, r=0.0, rz=0.72 * (1 if k % 2 else -1), skip="+x-x")
    for y in ys:
        for sx in (-2.2, 2.2):
            R.box(YEL, 0.3, 0.75, z1 - z0, x + sx, y - 0.3, 16, r=0.05)
        for k in range(8):
            R.box(WOODS[k % 5], 4.6, 0.16, 1.9, x, y + 0.14, z0 + 1.0 + 2.0 * k, r=0.03)
    # floor: a crated engine and a drum of absorbent; then blocks, bins and boxes
    R.box(WOODS[3], 4.6, 0.3, 6.4, x, 0.5, 12.2, r=0.03)
    engine_block(R, x, 0.65, 12.0, 0.1, IRON)
    tote(R, x, 0.0, 19.6, 0.05, DARK, 4.0, 2.6, 5.2)
    y = ys[0] + 0.22
    for z, r in ((10.2, 0.0), (14.4, 0.12)):
        engine_block(R, x, y, z, r, IRON if z < 12 else GREY)
    carton(R, x, y, 18.6, 3.6, 2.6, 3.2, 0.05); carton(R, x, y, 22.0, 3.4, 3.2, 2.6, -0.04, True)
    y = ys[1] + 0.22
    for k in range(5):
        tote(R, x - 0.4, y, 9.6 + 3.05 * k, 0.0, (BLUE, RED, BLUE, YEL, BLUE)[k], 3.4, 1.9, 2.7)
    y = ys[2] + 0.22
    carton(R, x, y, 10.0, 3.8, 2.8, 3.4, 0.04); carton(R, x, y, 13.8, 3.6, 3.4, 3.2, -0.07, True); carton(R, x + 0.2, y, 17.4, 3.4, 2.2, 3.0, 0.1)
    for k in range(3):
        R.lathe(LGREY, [(0.0, 0.7), (1.0, 0.7), None, (1.0, 0.7), (1.0, 0.0)], 18, x - 0.3, y + 0.75 * k, 21.4)
    y = ys[3] + 0.22
    for k, m in enumerate((YEL, BLUE, WHITE, YEL)):
        jug(R, x - 0.3, y, 9.6 + 1.9 * k, 1.4 + 0.3 * k, m)
    carton(R, x, y, 19.0, 3.8, 2.4, 3.6, 0.0); carton(R, x, y, 22.6, 3.4, 3.0, 2.8, 0.05)


def jug(R, x, y, z, ry, m):
    R.push(at(x, y, z, ry))
    R.box(m, 1.5, 2.1, 1.05, 0, 1.05, 0, r=0.16); R.box(m, 0.9, 0.7, 0.8, 0.2, 2.35, 0, r=0.14)
    R.cyl(BLACK, 0.3, 0.32, 0.35, 2.85, 0, 12); R.tube(m, [(-0.6, 1.7, 0), (-0.55, 2.5, 0), (0.0, 2.65, 0)], 0.13, 6, smooth=3)
    R.box(PAPER, 1.0, 1.0, 0.02, 0, 0.95, 0.53, r=0.0, skip="-z")
    R.pop()


def drum(R, x, z, m, top=True):
    r = 2.05
    prof = [(0, 7.15), (1.8, 7.15), (1.9, 7.4), (2.08, 7.4), (2.1, 7.25), (r, 7.1), (r, 5.05), (2.17, 4.95), (2.17, 4.8), (r, 4.7), (r, 2.65), (2.17, 2.55), (2.17, 2.4), (r, 2.3), (r, 0.25), (2.1, 0.12), (2.1, 0)]
    R.lathe(m, prof, 26, x, 0, z)
    if top:
        R.cyl(DSTEEL, 0.32, 0.14, x + 1.2, 7.22, z, 10); R.cyl(DSTEEL, 0.18, 0.12, x - 1.25, 7.21, z + 0.2, 8)
    a = 0.5
    R.box(PAPER, 1.5, 1.6, 0.02, x + math.sin(a) * 2.06, 3.7, z + math.cos(a) * 2.06, r=0.0, ry=a, skip="-z")


def tyre(R, x, y, z, r=3.1, w=2.0, rim=None, flat=True, ry=0.0):
    """a tyre lying down (flat) or standing; blocks of tread cut round it"""
    h = w / 2
    prof = [(r * 0.60, h * 0.72), (r * 0.66, h * 0.92), (r * 0.80, h * 1.0), (r * 0.93, h * 0.86), (r * 0.985, h * 0.62), None, (r * 0.985, h * 0.62), (r * 0.985, h * 0.16), None, (r * 0.95, h * 0.12), (r * 0.95, -h * 0.12), None,
            (r * 0.985, -h * 0.16), (r * 0.985, -h * 0.62), None, (r * 0.985, -h * 0.62), (r * 0.93, -h * 0.86), (r * 0.80, -h), (r * 0.66, -h * 0.92), (r * 0.60, -h * 0.72), (r * 0.60, h * 0.72)]
    R.push(at(x, y, z, ry, 0 if flat else PI / 2))
    R.lathe(RUBBER, prof, 30)
    n = 30
    for k in range(n):
        a = 2 * PI * (k + 0.5) / n
        for s in (-1, 1):
            R.box(RUBBER, 0.16, h * 0.62, r * 0.13, math.cos(a + 0.05 * s) * r * 0.99, s * h * 0.45, -math.sin(a + 0.05 * s) * r * 0.99, r=0.0, ry=a, skip="-x")
    if rim:
        R.lathe(rim, [(r * 0.61, h * 0.78), (r * 0.57, h * 0.6), (r * 0.54, -h * 0.5)], 26)
        R.cyl(rim, r * 0.16, 0.3, 0, h * 0.35, 0, 14)
        for k in range(5):
            R.box(rim, r * 0.46, 0.26, r * 0.16, math.cos(k * 2 * PI / 5) * r * 0.34, h * 0.35, -math.sin(k * 2 * PI / 5) * r * 0.34, r=0.08, ry=k * 2 * PI / 5)
    R.pop()


def pump_drum(R, x, z):
    R.box(BLACK, 5.4, 0.3, 5.4, x, 0.15, z, r=0.08)
    R.push(at(0, 0.3, 0)); drum(R, x, z, GREY, False); R.pop()
    R.cyl(STEEL, 0.24, 3.4, x + 0.8, 9.1, z, 10); R.cyl(CLAY, 0.45, 1.1, x + 0.8, 10.6, z, 12)
    R.tube(STEEL, [(x + 0.8, 11.1, z), (x + 1.3, 11.6, z), (x + 2.2, 11.5, z), (x + 2.6, 10.6, z)], 0.14, 8, smooth=4)
    R.tube(CHROME, [(x + 0.8, 10.7, z + 0.4), (x + 0.6, 11.0, z + 1.6), (x + 0.4, 10.2, z + 2.4)], 0.1, 6, smooth=3)


def creeper(R, x, z, ry):
    R.push(at(x, 0, z, ry))
    R.box(BLACK, 6.0, 0.34, 3.2, 0.8, 0.82, 0, r=0.12); R.box(BLACK, 1.6, 0.6, 2.8, -3.2, 1.1, 0, r=0.2)
    for s in (-1, 1):
        R.box(CLAY, 8.0, 0.28, 0.4, 0, 0.55, s * 1.5, r=0.06)
        for k in (-3.2, 0, 3.4):
            caster(R, k, s * 1.5, 0.24)
    R.pop()


def hoist(R, x, z, ry):
    """a folding engine hoist: legs, mast, boom, ram, chain"""
    R.push(at(x, 0, z, ry))
    for s in (-1, 1):
        R.box(CLAY, 9.5, 0.7, 0.7, 0.8, 0.95, s * 2.4, r=0.05, ry=s * 0.05)
        caster(R, 5.2, s * 2.65, 0.32); caster(R, -3.8, s * 2.2, 0.32)
        R.tube(CLAY, [(-2.4, 1.2, s * 2.2), (-3.6, 7.6, s * 0.5)], 0.18, 8)
    R.box(CLAY, 0.9, 0.8, 5.0, -3.8, 1.0, 0, r=0.05); R.box(CLAY, 0.9, 11.6, 0.9, -3.8, 6.9, 0, r=0.05)
    R.push(at(-3.8, 12.7, 0, 0, 0, 0.12))
    R.box(CLAY, 6.6, 0.95, 0.9, 3.1, 0, 0, r=0.05); R.box(CLAYD, 4.4, 0.7, 0.66, 6.8, 0, 0, r=0.04)
    for k in range(4):
        R.cyl(BLACK, 0.12, 0.94, 3.8 + 0.75 * k, 0, 0, 8, lying="z")
    R.pop()
    R.tube(CHROME, [(-3.3, 5.2, 0), (-1.0, 12.2, 0)], 0.2, 10); R.tube(DARK, [(-3.3, 5.2, 0), (-2.0, 9.2, 0)], 0.42, 12)
    hx = -3.8 + 8.6 * math.cos(0.12); hy = 12.7 + 8.6 * math.sin(0.12)
    for k in range(9):
        R.tube(STEEL, [(hx + 0.13 * math.cos(q) * (k % 2), hy - 0.55 - 0.36 * k + 0.24 * math.sin(q), 0.13 * math.cos(q) * (1 - k % 2)) for q in np.linspace(0, 2 * PI, 8)[:-1]], 0.05, 5, closed=True)
    R.tube(STEEL, [(hx, hy - 3.7, 0), (hx + 0.34, hy - 4.1, 0), (hx + 0.1, hy - 4.6, 0), (hx - 0.3, hy - 4.35, 0)], 0.12, 7, smooth=4)
    R.pop()


def lamp_stand(R, x, z):
    yaw = math.atan2(-x, -z)
    for i in range(3):
        a = i * 2 * PI / 3 + 0.5
        R.tube(BLACK, [(x + math.sin(a) * 2.4, 0.15, z + math.cos(a) * 2.4), (x, 5.4, z)], 0.11, 8)
        R.tube(BLACK, [(x + math.sin(a) * 1.4, 2.3, z + math.cos(a) * 1.4), (x, 1.9, z)], 0.07, 6)
        R.cyl(RUBBER, 0.18, 0.2, x + math.sin(a) * 2.4, 0.1, z + math.cos(a) * 2.4, 8)
    R.cyl(STEEL, 0.13, 8.2, x, 5.8, z, 10); R.cyl(BLACK, 0.24, 0.5, x, 5.4, z, 10)
    R.push(at(x, 10.4, z, yaw, 0.25))
    R.box(YEL, 2.5, 1.9, 0.7, 0, 0, 0, r=0.12)
    for k in range(6):
        R.box(DARK, 0.1, 1.6, 0.4, -1.0 + 0.4 * k, 0, -0.5, r=0.0)
    R.box(BULB, 2.0, 1.4, 0.08, 0, 0, 0.36, r=0.03)
    for s in (-1, 1):
        R.tube(BLACK, [(s * 1.4, -1.35, 0), (s * 1.4, 0.2, 0)], 0.09, 6)
    R.box(BLACK, 2.9, 0.2, 0.24, 0, -1.35, 0, r=0.04)
    R.pop()
    R.tube(BLACK, [(x, 5.4, z - 0.2), (x - 1.0, 1.2, z + 0.4), (x - 2.6, 0.12, z + 2.2), (x - 6.0, 0.12, z + 1.2), (x - 9.0, 0.12, z + 4.2)], 0.1, 6, smooth=5)


def drain(R, x, z, L):
    R.box(BLACK, L - 0.2, 0.05, 1.7, x, 0.03, z, r=0.0, skip="-y", cut=4)
    for s in (-1, 1):
        R.box(STEEL, L + 0.6, 0.14, 0.24, x, 0.07, z + s * 0.98, r=0.03, skip="-y", cut=4)
    n = int(L / 0.62)
    for i in range(n + 1):
        R.box(STEEL, 0.26, 0.12, 1.72, x - L / 2 + L * i / n, 0.08, z, r=0.0, skip="-y+z-z")


def monitor(R):
    """the rolling stand of the workshop monitor (SCREEN_SPOT in src/vis/garage.js: the picture is the game's)"""
    R.push(at(-11.5, 0, -5.5, 0.97))
    for s in (-1, 1):
        R.box(DARK, 0.6, 0.34, 3.6, s * 1.5, 0.75, -0.2, r=0.08)
        for e in (-1.7, 1.3):
            caster(R, s * 1.5, e, 0.26)
    R.box(DARK, 3.4, 0.34, 0.6, 0, 0.75, -0.4, r=0.08)
    R.box(DARK, 0.7, 4.2, 0.45, 0, 2.7, -0.75, r=0.08)
    R.box(BLACK, 8.7, 4.7, 0.42, 0, 4.3, -0.28, r=0.12, cut=2.2); R.box(DARK, 5.0, 3.0, 0.5, 0, 4.2, -0.6, r=0.15)
    R.box(LEDG, 0.14, 0.08, 0.03, 3.9, 2.1, -0.06, r=0.0)
    R.box(DARK, 3.4, 0.16, 1.3, 0, 1.5, 0.7, r=0.05); R.box(BLACK, 3.0, 0.14, 1.0, 0, 1.64, 0.72, r=0.04)
    R.pop()


def pegboard(R, W):
    """tools on the wall over the bench: a steel board 22 by 12.4, centre 16 up"""
    R.push(at(W / 2 - 0.75, 16.2, -8.0, -PI / 2))
    R.box(DARK, 22.0, 12.4, 0.3, 0, 0, 0.1, r=0.05, cut=2.0)
    for s in (-1, 1):
        R.box(DSTEEL, 22.3, 0.3, 0.5, 0, s * 6.2, 0.2, r=0.04); R.box(DSTEEL, 0.3, 12.6, 0.5, s * 11.1, 0, 0.2, r=0.04)
    for i in range(27):                                # the slots
        for j in range(14):
            R.quad(BLACK, 0.12, 0.42, -10.4 + 0.8 * i, -5.6 + 0.86 * j, 0.262)
    z = 0.42

    def spanner(x, y, L, m=CHROME, rz=0.0):
        w = 0.16 + L * 0.035; h = w * 2.0
        p = [(-w, 0), (w, 0), (w, L * 0.78), (h, L * 0.84), (h * 1.05, L * 0.96), (h * 0.55, L), (h * 0.45, L * 0.9), (-h * 0.45, L * 0.9), (-h * 0.55, L), (-h * 1.05, L * 0.96), (-h, L * 0.84), (-w, L * 0.78)]
        R.prism(m, p, 0.14, x, y, z, rz=rz)
        R.lathe(m, [(w * 0.9, 0.09), (w * 2.1, 0.09), None, (w * 2.1, 0.09), (w * 2.1, -0.09)], 12, x, y - w * 0.8, z, rx=PI / 2)

    for k in range(11):                                # combination spanners, long to short
        L = 4.6 - 0.29 * k
        spanner(-10.1 + 0.86 * k, 5.2 - L, L)
    for k in range(7):                                 # screwdrivers
        x = 0.4 + 0.75 * k
        m = (RED, YEL, BLACK, RED, BLUE, YEL, BLACK)[k]; L = 1.6 + 0.35 * (k % 4)
        R.lathe(m, [(0, 0.0), (0.2, -0.04), (0.23, -0.4), (0.17, -0.9), (0.22, -1.2), (0.12, -1.4)], 10, x, 5.2, z + 0.1)
        R.cyl(CHROME, 0.065, L, x, 5.2 - 1.4 - L / 2, z + 0.1, 6)
    for k, (h, m) in enumerate(((3.9, WOODS[2]), (3.4, YEL), (3.6, BLACK))):   # hammers
        x = 6.4 + 1.6 * k
        R.cyl(m, 0.16, h, x, 4.6 - h / 2, z + 0.18, 8); R.cyl(DSTEEL if k < 2 else CLAY, 0.34, 1.35, x, 4.7, z + 0.18, 12, lying="x")
        if k == 0:
            R.lathe(DSTEEL, [(0, 0.35), (0.3, 0.2), (0.34, 0)], 10, x - 0.66, 4.7, z + 0.18, rz=PI / 2)
    for k in range(5):                                 # pliers
        x = -9.4 + 1.65 * k; m = (RED, BLUE, RED, YEL, BLACK)[k]
        for s in (-1, 1):
            R.tube(m, [(x + s * 0.12, -0.5, z), (x + s * 0.42, -1.2, z), (x + s * 0.38, -2.3, z)], 0.11, 6, smooth=3)
        R.prism(STEEL, [(-0.28, -0.2), (0.28, -0.2), (0.3, 0.25), (0.08, 1.0 + 0.2 * (k % 2)), (-0.08, 1.0 + 0.2 * (k % 2)), (-0.3, 0.25)], 0.2, x, -0.25, z)
        R.cyl(DSTEEL, 0.12, 0.26, x, -0.15, z, 8, lying="z")
    for r, n, y in ((0, 11, 0.5), (1, 9, -0.9)):       # sockets on two rails
        R.box(RED if r else STEEL, n * 0.78 + 0.5, 0.2, 0.3, 4.2 + 0.4 * r, y - 0.42, z, r=0.03)
        for k in range(n):
            q = 0.17 + 0.017 * k + 0.05 * r
            R.cyl(CHROME, q, 0.6 + 0.2 * r, 4.2 + 0.4 * r - n * 0.39 + 0.78 * (k + 0.5), y, z + 0.14, 10)
    for k in range(3):                                 # ratchets and a torque wrench
        L = 2.6 + 0.9 * k + (1.8 if k == 2 else 0); y = -2.4 - 0.75 * k
        x0 = 0.6
        R.cyl(CHROME, 0.12, L, x0 + L / 2, y, z + 0.05, 8, lying="x"); R.cyl(CHROME, 0.3, 0.3, x0, y, z + 0.08, 12, lying="z")
        R.cyl(BLACK if k < 2 else RED, 0.2, L * 0.36, x0 + L * 0.86, y, z + 0.05, 10, lying="x")
    R.prism(WOODS[0], [(0, 0), (1.5, 0.2), (1.6, 1.3), (0.9, 1.5), (0.1, 1.2)], 0.22, 8.4, -4.8, z)      # hand saw
    R.prism(CHROME, [(1.4, 0.2), (1.5, 1.2), (-3.6, 0.95), (-3.6, 0.45)], 0.05, 8.4, -4.8, z)
    for k in range(4):                                 # adjustable spanners and a pipe wrench
        x = -9.9 + 1.5 * k; L = 2.2 + 0.4 * k; m = RED if k == 3 else CHROME
        R.prism(m, [(-0.14, 0), (0.14, 0), (0.2, L * 0.7), (0.5, L * 0.78), (0.55, L * 0.86), (0.05, L * 0.86), (0.05, L * 0.93), (0.42, L * 0.96), (0.38, L), (-0.35, L * 0.97), (-0.42, L * 0.78), (-0.2, L * 0.7)], 0.18, x, -5.8, z)
        R.cyl(DSTEEL, 0.11, 0.4, x + 0.12, -5.8 + L * 0.74, z, 8, lying="x")
    for k in range(3):                                 # feeler gauges, tape, a coil of hose
        R.lathe((YEL, BLACK, BLUE)[k], [(0.3, 0.16), (0.62, 0.16), (0.7, 0.08), (0.7, -0.08), (0.62, -0.16), (0.3, -0.16), (0.3, 0.16)], 16, -3.2 + 1.55 * k, -4.9, z + 0.1, rx=PI / 2)
    R.pop()


def corner_goods(R, W):
    """bins, cartons and jugs on the back wall, left of the roll-up door"""
    x, z = W * 0.22 - min(26, W * 0.36) / 2 - 8.2, -D / 2 + 3.2
    tote(R, x, 0, z, 0.04, BLUE, 4.6, 2.5, 3.4); carton(R, x + 4.7, 0, z + 0.1, 3.6, 2.6, 2.8, -0.12)
    tote(R, x + 0.1, 2.5, z + 0.05, -0.03, BLUE, 4.4, 2.1, 3.2); carton(R, x + 4.6, 2.6, z, 2.8, 1.8, 2.4, 0.2, True)
    jug(R, x - 3.4, 0, z + 0.3, 0.4, YEL); jug(R, x - 1.0, 0, z + 3.0, -0.3, BLUE)


def left_wall(R, W, H):
    """hose reel, first aid box, a clock, a coat rail with a jacket"""
    R.push(at(-W / 2 + 0.7, 0, 0, PI / 2))
    # the rail's x runs toward the back wall (-z): x = -z of the room
    R.push(at(-20.5, 15.5, 0.0))                       # air hose reel (z = +20.5)
    R.box(DSTEEL, 1.2, 3.0, 0.3, 0, 0, 0.15, r=0.05); R.cyl(CLAY, 2.0, 0.16, 0, 0, 0.7, 24, lying="z"); R.cyl(CLAY, 2.0, 0.16, 0, 0, 2.3, 24, lying="z")
    for k in range(4):
        R.lathe(BLACK, [(1.45 + 0.24 * math.cos(q), 0.24 * math.sin(q)) for q in np.linspace(0, 2 * PI, 8)], 22, 0, 0, 0.98 + 0.36 * k, rx=PI / 2)
    R.tube(BLACK, [(1.5, -0.4, 1.5), (1.6, -4.0, 1.5), (1.3, -7.6, 1.6), (0.9, -8.0, 1.7), (0.5, -7.4, 1.6), (0.6, -5.0, 1.5)], 0.2, 7, smooth=5)
    R.pop()
    R.box(WHITE, 3.2, 3.6, 1.1, 0.5, 13.4, 0.55, r=0.12)               # first aid, between the posters
    R.box(RED, 1.5, 0.45, 0.04, 0.5, 13.6, 1.12, r=0.0); R.box(RED, 0.45, 1.5, 0.04, 0.5, 13.6, 1.12, r=0.0)
    R.cyl(BLACK, 1.75, 0.4, -1.0, H - 11.5, 0.2, 28, lying="z") if H > 36 else None
    R.box(WOODS[0], 7.0, 0.7, 0.3, 26.0, 13.6, 0.15, r=0.05)            # coat rail (z = -26), above the tyres
    for k in range(4):
        R.tube(CHROME, [(23.4 + 1.75 * k, 13.6, 0.3), (23.4 + 1.75 * k, 13.4, 0.8), (23.4 + 1.75 * k, 13.9, 0.95)], 0.09, 6, smooth=3)
    R.pop()


def sign_frame(R, W, H):
    """a steel frame round the sign (the game draws its face, 24 by 6) and three gooseneck lamps that light it"""
    R.push(at(-W * 0.16, H * 0.70, -D / 2 + 0.6))
    for s in (-1, 1):
        R.box(DSTEEL, 24.9, 0.4, 0.4, 0, s * 3.2, 0.12, r=0.05, cut=3); R.box(DSTEEL, 0.4, 6.8, 0.4, s * 12.25, 0, 0.12, r=0.05)
    for x in (-8, 0, 8):
        R.tube(BLACK, [(x, 3.9, 0.0), (x, 5.4, 0.6), (x, 5.9, 2.2), (x, 5.2, 3.3)], 0.13, 8, smooth=5)
        R.cyl(BLACK, 0.4, 0.2, x, 3.9, 0.1, 12, lying="z")
        R.push(at(x, 5.0, 3.4, 0, 0.62))
        R.lathe(BLACK, [(0.0, 0.55), (0.3, 0.5), (0.4, 0.2), (1.15, -0.45), (1.2, -0.5)], 18)
        R.cyl(BULB, 0.62, 0.16, 0, -0.34, 0, 14)
        R.pop()
    R.pop()


def gantry(R, W, H):
    """the second bay's crane: a runway each side of the left bay and a travelling beam with its hoist"""
    xa, xb = -W / 2 + 14.0, -W * 0.24
    yb = 25.0
    for x in (xa, xb):
        for z in (-27.0, 27.0):
            hbeam(R, BLUE, yb - 1.0, 1.4, 1.5, x, (yb - 1.0) / 2, z, PI / 2, up=True)
            R.box(DSTEEL, 2.4, 0.2, 2.4, x, 0.1, z, r=0.03, skip="-y")
            R.tube(BLUE, [(x, yb - 4.5, z), (x, yb - 1.2, z - math.copysign(3.2, z))], 0.24, 8)
        hbeam(R, BLUE, 58.0, 1.3, 1.8, x, yb, 0, PI / 2)
    z = -9.0
    for s in (-0.9, 0.9):
        R.box(YEL, xb - xa + 2.4, 1.5, 0.5, (xa + xb) / 2, yb + 1.75, z + s, r=0.05)
    for x in (xa, xb):
        R.box(YEL, 1.2, 1.1, 5.0, x, yb + 1.5, z, r=0.1)
        for s in (-1.8, 1.8):
            R.cyl(DSTEEL, 0.5, 0.5, x, yb + 1.2, z + s, 14, lying="x")
    xm = (xa + xb) / 2 + 1.5
    R.box(YEL, 2.4, 1.6, 2.2, xm, yb + 0.2, z, r=0.15); R.cyl(DARK, 0.75, 2.4, xm + 1.9, yb + 0.2, z, 16, lying="x")
    for s in (-0.3, 0.3):
        R.cyl(DSTEEL, 0.06, 7.6, xm + s, yb - 4.2, z, 6, caps=False)
    R.box(YEL, 1.0, 1.3, 0.7, xm, yb - 8.4, z, r=0.14)
    R.tube(STEEL, [(xm, yb - 9.0, z), (xm + 0.6, yb - 9.9, z), (xm + 0.1, yb - 10.8, z), (xm - 0.6, yb - 10.2, z)], 0.2, 8, smooth=5)
    R.tube(BLACK, [(xm - 1.0, yb, z + 0.8), (xm - 1.6, yb - 8, z + 1.2), (xm - 1.6, 9.0, z + 1.2)], 0.08, 6)
    R.box(YEL, 0.6, 1.8, 0.5, xm - 1.6, 8.4, z + 1.2, r=0.1)


# ------------------------------------------------------------------ what the player buys (buildUpgrades in src/vis/garage.js)
def up_dyno(R, W, pro):
    """an engine dyno absorber on its bed, with a console; pro: glass, ducting, an instrument bank"""
    x, z = W * 0.30, 14.0
    R.box(IRON, 11.5, 0.6, 9.4, x, 0.3, z, r=0.06)
    for k in range(5):
        R.box(BLACK, 11.3, 0.03, 0.26, x, 0.62, z - 3.6 + 1.8 * k, r=0.0, skip="-y")
    for s in (-1, 1):                                  # A frames
        R.prism(CLAY, [(-3.2, 0), (3.2, 0), (1.1, 6.4), (-1.1, 6.4)], 0.7, x + s * 2.9, 0.6, z, ry=PI / 2)
        R.cyl(DSTEEL, 1.25, 0.9, x + s * 2.9, 6.6, z, 20, lying="x")
    R.push(at(x, 6.6, z, 0, 0, PI / 2))
    R.lathe(GREY, [(0, 2.4), (1.4, 2.35), (2.9, 1.9), (3.3, 1.5), None, (3.3, 1.5), (3.3, 0.9), (3.05, 0.8), (3.05, -0.8), (3.3, -0.9), (3.3, -1.5), None, (3.3, -1.5), (2.9, -1.9), (1.4, -2.35), (0, -2.4)], 30)
    for k in range(12):
        a = 2 * PI * k / 12
        R.box(GREY, 1.3, 0.24, 0.24, 2.2 * math.cos(a), 2.0, 2.2 * math.sin(a), r=0.0, ry=-a)
        R.cyl(STEEL, 0.17, 3.3, 3.42 * math.cos(a + 0.26), 0, 3.42 * math.sin(a + 0.26), 6)
    R.pop()
    R.cyl(STEEL, 0.55, 9.6, x - 0.8, 6.6, z, 14, lying="x"); R.cyl(STEEL, 1.35, 0.35, x - 5.4, 6.6, z, 20, lying="x")
    for k in range(6):
        a = k * PI / 3
        R.cyl(DSTEEL, 0.16, 0.5, x - 5.6, 6.6 + 0.95 * math.cos(a), z + 0.95 * math.sin(a), 6, lying="x")
    R.box(STEEL, 0.5, 0.6, 5.2, x, 6.6, z + 5.2, r=0.05); R.cyl(CHROME, 0.4, 1.5, x, 5.6, z + 7.4, 12); R.box(DSTEEL, 1.4, 4.6, 1.2, x, 2.6, z + 7.4, r=0.06)
    R.tube(BLUE, [(x + 1.2, 9.6, z), (x + 1.4, 12.5, z), (x + 3.0, 14.2, z + 1.0), (x + 6.5, 14.2, z + 1.4)], 0.42, 10, smooth=5)
    R.tube(BLUE, [(x + 1.2, 3.6, z + 1.0), (x + 2.4, 1.4, z + 3.6), (x + 7.0, 1.0, z + 4.6)], 0.42, 10, smooth=5)
    # console: its screen is the game's, at (x-1, 7.2, z-11.1), leaning back
    cx, cz = x - 1.0, z - 9.4
    R.box(GREY, 7.4, 4.6, 3.2, cx, 2.3, cz, r=0.12); R.prism(DARK, [(-1.5, 4.6), (1.7, 4.6), (0.7, 9.6), (-1.5, 9.6)], 7.0, cx, 0, cz, ry=PI / 2)
    R.box(DARK, 7.2, 0.3, 1.8, cx, 4.7, cz - 2.0, r=0.06)
    for k in range(6):
        R.cyl((RED, BLACK, BLACK, GREENM, BLACK, YEL)[k], 0.22, 0.18, cx - 2.8 + 1.1 * k, 4.92, cz - 2.2, 10)
    R.cyl(BLACK, 0.1, 1.0, cx + 2.9, 5.3, cz - 1.8, 8); R.cyl(RED, 0.26, 0.3, cx + 2.9, 5.9, cz - 1.8, 10)
    if pro:
        gx = W * 0.44
        for z1 in (-7.0, 6.0, 19.0):
            R.box(DSTEEL, 0.9, 21.0, 0.9, gx, 10.5, z1, r=0.05)
        for y in (0.4, 4.0, 20.8):
            R.box(DSTEEL, 0.7, 0.7, 26.0, gx, y, 6.0, r=0.05)
        for k in range(3):
            R.box(BLACK, 2.2, 1.6, 0.4, cx - 2.4 + 2.4 * k, 10.4, cz + 0.2, r=0.06); R.quad(SCRB, 1.9, 1.3, cx - 2.4 + 2.4 * k, 10.4, cz - 0.01, PI)
        hood(R, W * 0.20, 14.0, 12.0, 2.4)


def hood(R, x, z, y, r):
    """an extraction hood on a duct that runs to the back"""
    R.lathe(GALV, [(r * 0.75, 6.0), (r * 0.75, 3.6), None, (r * 0.75, 3.6), (r * 1.9, 0.6), None, (r * 1.9, 0.6), (r * 1.9, 0.0)], 24, x, y, z)
    R.lathe(DARK, [(r * 1.85, 0.05), (r * 0.7, 3.4), (0, 3.4)], 24, x, y, z)
    R.cyl(GALV, r * 0.75, 14.0, x, y + 6.4, z + 5.0, 24, lying="z")
    for k in range(5):
        R.cyl(DSTEEL, r * 0.79, 0.22, x, y + 6.4, z - 0.8 + 3.0 * k, 24, lying="z")


def up_mill(R, W):
    """a knee mill and a lathe"""
    x, z = -W * 0.32 - 2.2, 10.6
    m = GREENM
    R.box(m, 4.0, 1.2, 5.6, x, 0.6, z, r=0.15); R.box(m, 2.6, 9.6, 2.8, x, 6.0, z - 1.0, r=0.3); R.box(m, 2.4, 2.4, 6.6, x, 11.8, z + 0.4, r=0.25)
    R.box(m, 2.0, 2.4, 3.2, x, 5.0, z + 1.8, r=0.15); R.cyl(STEEL, 0.4, 3.0, x, 2.4, z + 2.0, 12)
    R.box(DSTEEL, 2.6, 0.7, 3.2, x, 6.6, z + 1.9, r=0.05); R.box(STEEL, 9.6, 0.7, 2.4, x, 7.3, z + 1.9, r=0.05)
    for s in (-1, 1):
        R.cyl(CHROME, 0.85, 0.2, x + s * 5.3, 7.3, z + 1.9, 18, lying="x"); R.cyl(BLACK, 0.12, 0.7, x + s * 5.7, 7.9, z + 1.9, 8, lying="x")
        R.box(DSTEEL, 0.9, 0.7, 1.4, x + s * 1.6, 8.0, z + 1.9, r=0.05)
    R.box(LGREY, 2.3, 0.9, 1.0, x, 8.0, z + 1.9, r=0.05)
    R.box(m, 2.0, 3.6, 2.2, x, 12.0, z + 4.4, r=0.3); R.cyl(m, 0.95, 2.6, x, 14.9, z + 4.4, 18); R.cyl(DARK, 0.7, 0.4, x, 16.3, z + 4.4, 16)
    R.cyl(STEEL, 0.55, 1.4, x, 9.8, z + 4.4, 14, r2=0.4); R.cyl(CHROME, 0.16, 1.0, x, 8.8, z + 4.4, 8)
    for k in range(3):
        a = k * 2 * PI / 3
        R.tube(CHROME, [(x + 1.1, 11.6, z + 4.6), (x + 1.3, 11.6 + 1.5 * math.sin(a), z + 4.6 + 1.5 * math.cos(a))], 0.08, 6); R.lathe(BLACK, [(0, 0.2), (0.2, 0), (0, -0.2)], 8, x + 1.3, 11.6 + 1.5 * math.sin(a), z + 4.6 + 1.5 * math.cos(a))
    R.box(BLACK, 2.4, 1.6, 0.4, x + 3.0, 12.4, z + 3.2, r=0.08, ry=0.5); R.push(at(x + 3.0, 12.4, z + 3.2, 0.5)); R.quad(SCRG, 2.0, 1.1, 0, 0, 0.21); R.pop()
    R.tube(DSTEEL, [(x + 1.2, 12.8, z + 1.0), (x + 2.6, 12.8, z + 2.6)], 0.12, 6)
    # lathe
    x, z = -W * 0.32 + 6.6, 11.4
    R.push(at(x, 0, z, 0.12))
    for s in (-3.4, 3.2):
        R.box(m, 2.6, 5.2, 3.4, s, 2.6, 0, r=0.18)
    R.box(DSTEEL, 10.0, 0.3, 4.0, 0, 1.4, 0, r=0.05); R.box(m, 10.2, 1.2, 2.2, 0, 5.8, 0, r=0.08)
    for s in (-0.7, 0.7):
        R.box(STEEL, 10.0, 0.3, 0.4, 0, 6.5, s, r=0.05)
    R.box(m, 3.4, 3.2, 3.0, -3.6, 8.0, 0, r=0.2); R.cyl(STEEL, 1.15, 0.9, -1.4, 8.0, 0, 20, lying="x"); R.cyl(STEEL, 0.36, 3.6, 0.8, 8.0, 0, 12, lying="x")
    for k in range(3):
        a = k * 2 * PI / 3
        R.box(DSTEEL, 0.5, 0.6, 0.4, -0.75, 8.0 + 0.7 * math.cos(a), 0.7 * math.sin(a), r=0.03, rx=a)
    R.box(m, 1.6, 1.8, 1.8, 4.2, 7.5, 0, r=0.15); R.cyl(STEEL, 0.4, 1.4, 3.0, 8.0, 0, 12, lying="x"); R.cyl(CHROME, 0.6, 0.16, 5.2, 8.0, 0, 14, lying="x")
    R.box(DSTEEL, 1.8, 0.8, 3.2, 1.4, 6.9, 0.3, r=0.06); R.box(DSTEEL, 0.9, 0.8, 0.9, 1.4, 7.7, 0.8, r=0.05); R.cyl(CHROME, 0.5, 0.16, 1.4, 6.0, 1.9, 14, lying="z")
    for k in range(3):
        R.cyl((RED, BLACK, YEL)[k], 0.17, 0.2, -4.5 + 0.8 * k, 8.9, 1.55, 8, lying="z")
    R.pop()


def up_cnc(R, W):
    """a machining centre and a granite plate"""
    x, z = -W * 0.36, 24.0
    R.push(at(x, 0, z, PI))                            # its front looks at the engine (-z)
    R.box(DARK, 10.4, 1.0, 7.8, 0, 0.6, 0, r=0.1); R.box(WHITE, 10.6, 7.6, 8.0, 0, 4.9, 0, r=0.35); R.box(WHITE, 10.6, 7.4, 6.8, 0, 12.2, -0.5, r=0.35)
    R.box(CLAY, 10.7, 0.6, 8.1, 0, 8.4, 0, r=0.1)
    R.box(DARK, 6.0, 6.0, 0.3, -1.6, 10.4, 3.25 - 0.4 + 0.2, r=0.15); R.box(BLACK, 5.2, 4.8, 0.1, -1.6, 10.6, 3.24, r=0.05); R.quad(SCRB, 4.6, 0.3, -1.6, 12.6, 3.31)
    R.cyl(CHROME, 0.14, 3.4, 1.0, 10.4, 3.7, 10)
    R.box(GREY, 2.9, 5.6, 1.2, 4.6, 10.4, 3.6, r=0.15, ry=-0.35)
    R.push(at(4.6, 10.4, 3.6, -0.35)); R.quad(SCRG, 2.2, 1.7, 0, 1.4, 0.62)
    for i in range(4):
        for j in range(4):
            R.box((LGREY, LGREY, YEL, LGREY)[(i + j) % 4], 0.38, 0.32, 0.1, -0.8 + 0.52 * i, -0.2 - 0.48 * j, 0.62, r=0.03)
    R.cyl(RED, 0.3, 0.3, 0.9, -2.2, 0.7, 12, lying="z"); R.pop()
    for k, m in enumerate((LEDR, LEDA, LEDG)):
        R.cyl(m, 0.28, 0.6, 4.4, 17.9 - 0.62 * k, -1.0, 12)
    R.cyl(DSTEEL, 0.12, 0.8, 4.4, 16.2, -1.0, 8)
    R.pop()
    R.box(GREY, 7.0, 4.4, 5.0, x + 11.6, 2.6, z + 2, r=0.1); R.box(Mat(0x202225, 0.16), 8.0, 1.3, 6.0, x + 11.6, 5.6, z + 2, r=0.06)
    R.cyl(DSTEEL, 0.9, 0.3, x + 13.4, 6.4, z + 1.0, 16); R.cyl(CHROME, 0.16, 3.4, x + 13.4, 8.2, z + 1.0, 8); R.tube(CHROME, [(x + 13.4, 9.4, z + 1.0), (x + 11.6, 8.4, z + 1.0)], 0.12, 6)
    R.cyl(STEEL, 1.1, 0.8, x + 10.2, 6.65, z + 2.6, 20); R.cyl(BLACK, 0.4, 0.82, x + 10.2, 6.66, z + 2.6, 14)


def up_flow(R, W):
    x, z = W * 0.40 - 6.4, -8.0
    R.push(at(x, 0, z, -PI / 2))                       # faces the engine
    R.box(BLUE, 6.4, 7.0, 5.4, 0, 3.9, 0, r=0.2); R.box(DSTEEL, 6.7, 0.4, 5.7, 0, 7.6, 0, r=0.05)
    for k in range(5):
        R.box(BLACK, 4.6, 0.2, 0.08, 0, 1.6 + 0.5 * k, 2.72, r=0.0)
    R.box(BLUE, 6.4, 6.6, 1.0, 0, 11.0, -2.2, r=0.12); R.box(BLACK, 5.6, 5.4, 0.1, 0, 11.1, -1.68, r=0.04)
    for k in range(4):
        R.cyl(CHROME, 0.13, 4.6, -2.0 + 0.8 * k, 11.1, -1.5, 8); R.box(SCRG if k % 2 else LEDR, 0.12, 1.4 + 0.6 * k, 0.1, -2.0 + 0.8 * k, 9.4 + 0.3 * k, -1.36, r=0.0)
    R.quad(SCRB, 1.7, 1.3, 1.8, 12.3, -1.6); R.cyl(BLACK, 0.4, 0.2, 1.8, 10.2, -1.6, 12, lying="z")
    # a cylinder head on its adapter, with a clay horn
    R.cyl(LGREY, 1.5, 0.7, -0.4, 8.1, 0.8, 20); R.box(LGREY, 4.4, 1.4, 2.2, -0.2, 9.2, 0.8, r=0.12)
    for k in range(4):
        R.cyl(BLACK, 0.28, 0.06, -1.7 + 1.0 * k, 9.3, 1.92, 12, lying="z"); R.cyl(CHROME, 0.13, 0.7, -1.7 + 1.0 * k, 10.2, 0.6, 8)
    R.lathe(CLAY, [(0.36, 1.2), (0.42, 0.8), (0.8, 0.25), (1.1, 0.1)], 16, -0.7, 9.3, 3.1, rx=-PI / 2)
    R.pop()


def up_boost(R, W):
    x, z = -W * 0.10, -D / 2 + 5.2
    # compressor: a tank on feet, motor and pump on top
    R.push(at(x, 0, z))
    R.push(at(0, 3.9, 0, 0, 0, PI / 2)); R.lathe(BLUE, [(0, 5.6), (1.2, 5.45), (2.1, 4.9), (2.5, 4.0), (2.5, -4.0), (2.1, -4.9), (1.2, -5.45), (0, -5.6)], 26); R.pop()
    for s in (-1, 1):
        for e in (-1, 1):
            R.box(BLUE, 0.7, 2.0, 0.3, s * 3.2, 1.0, e * 1.7, r=0.04)
    R.box(DSTEEL, 8.0, 0.24, 3.0, 0, 6.5, 0, r=0.04)
    R.cyl(GREY, 1.05, 2.6, -2.2, 7.8, 0, 18, lying="z"); R.cyl(DARK, 0.6, 0.3, -2.2, 7.8, 1.6, 14, lying="z")
    R.box(IRON, 2.0, 1.4, 2.2, 1.9, 7.4, 0, r=0.12)
    for s in (-1, 1):
        for k in range(6):
            R.box(IRON, 1.5, 0.1, 1.5, 1.9 + s * (0.6 + 0.22 * k), 8.4 + 0.24 * k, 0, r=0.0, rz=-s * 0.7)
    R.cyl(DARK, 1.5, 0.3, 1.9, 7.6, 1.9, 24, lying="z")
    R.tube(BLACK, [(-2.2, 8.35, 1.8), (1.9, 9.05, 1.9)], 0.1, 5); R.tube(BLACK, [(-2.2, 7.25, 1.8), (1.9, 6.15, 1.9)], 0.1, 5)
    R.tube(COPPER, [(3.2, 9.4, 0), (4.3, 9.0, 0), (4.4, 7.4, 0), (3.9, 6.2, 0)], 0.14, 8, smooth=4)
    R.cyl(CHROME, 0.4, 0.2, -4.2, 6.6, 1.0, 14, lying="z")
    R.pop()
    # turbos on a wall shelf: under the sign
    R.box(WOODS[3], 15.0, 0.4, 3.0, x + 1.0, 12.6, -D / 2 + 2.2, r=0.05)
    for s in (-6, 0, 6):
        R.box(DSTEEL, 0.3, 1.6, 2.4, x + 1.0 + s, 11.7, -D / 2 + 1.9, r=0.0)
    for k in range(4):
        turbo(R, x - 4.6 + 3.7 * k, 14.0, -D / 2 + 2.3, 0.9 + 0.12 * k)


def turbo(R, x, y, z, s):
    """compressor and turbine housings, each a scroll that grows round to its outlet"""
    for side, m in ((-1, IRON), (1, LGREY)):
        n = 22
        P = [((0.82 + 0.20 * i / n) * math.cos(2 * PI * i / n), (0.82 + 0.20 * i / n) * math.sin(2 * PI * i / n)) for i in range(n + 1)]
        V, N, T = [], [], []
        for i, (px, py) in enumerate(P):
            r = 0.2 + 0.22 * i / n; q = math.hypot(px, py); ux, uy = px / q, py / q
            for k in range(8):
                a = 2 * PI * k / 8
                V.append((px + ux * r * math.cos(a), py + uy * r * math.cos(a), r * math.sin(a))); N.append((ux * math.cos(a), uy * math.cos(a), math.sin(a)))
        for i in range(n):
            for k in range(8):
                a, b, c, d = i * 8 + k, i * 8 + (k + 1) % 8, (i + 1) * 8 + (k + 1) % 8, (i + 1) * 8 + k
                T += [(a, d, c), (a, c, b)]
        V = np.array(V); N = np.array(N); T = np.array(T)
        fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); f = np.einsum("ij,ij->i", fn, N[T[:, 0]]) < 0; T[f] = T[f][:, ::-1]
        M = at(x + side * 0.75 * s, y, z, PI / 2); M[:3, :3] *= s
        R.add(V, N, T, m, M)
        R.push(at(x + side * 0.75 * s, y, z, 0, 0, -side * PI / 2))
        R.lathe(m, [(0.42 * s, 0.75 * s), (0.62 * s, 0.75 * s), None, (0.62 * s, 0.75 * s), (0.6 * s, 0.35 * s), (0.9 * s, 0.1 * s), (0.9 * s, -0.2 * s)], 18); R.lathe(BLACK, [(0, 0.45 * s), (0.42 * s, 0.75 * s)], 14)
        R.pop()
        R.cyl(m, 0.44 * s, 0.7 * s, x + side * 0.75 * s, y - 0.1 * s, z + 1.05 * s, 12, lying="z") if side > 0 else R.box(m, 0.9 * s, 0.9 * s, 0.3 * s, x + side * 0.75 * s, y - 0.95 * s, z + 0.6 * s, r=0.05)
    R.cyl(IRON, 0.5 * s, 1.0 * s, x, y, z, 14, lying="x")


def up_prestige(R, W, H):
    R.group = "prestige_display"
    x, z = W * 0.34, D * 0.36
    R.cyl(DARK, 5.0, 0.8, x, 0.4, z, 40); R.cyl(CLAY, 4.7, 0.16, x, 0.86, z, 40); R.cyl(DARK, 4.4, 1.3, x, 1.2, z, 40)
    R.lathe(BULB, [(4.62, 0.98), (4.62, 0.9)], 40, x, 0, z)
    R.push(at(x, 1.85, z, 0.5))
    R.box(CHROME, 0.5, 1.6, 3.0, -1.6, 0.8, 0, r=0.08); R.box(CHROME, 0.5, 1.6, 3.0, 1.6, 0.8, 0, r=0.08)
    R.box(LGREY, 4.6, 2.0, 2.4, 0, 2.6, 0, r=0.2); R.box(DARK, 4.4, 0.9, 1.8, 0, 1.4, 0, r=0.2)
    for s in (-1, 1):
        R.push(at(0, 3.6, 0, 0, s * 0.72)); R.box(LGREY, 4.6, 2.2, 1.5, 0, 0.9, 0, r=0.1); R.box(CHROME, 4.4, 0.8, 1.3, 0, 2.3, 0, r=0.25)
        for k in range(4):
            R.tube(CHROME, [(-1.65 + 1.1 * k, 1.2, s * 0.8), (-1.65 + 1.1 * k, 0.7, s * 1.6), (-1.4 + 0.9 * k, -0.6, s * 1.9)], 0.24, 8, smooth=4)
        R.pop()
    R.box(LGREY, 3.8, 0.7, 1.5, 0, 5.0, 0, r=0.2)
    for k in range(4):
        for s in (-0.45, 0.45):
            R.lathe(CHROME, [(0.36, 1.1), (0.3, 1.0), (0.22, 0.6), (0.22, 0)], 14, -1.35 + 0.9 * k, 5.3, s); R.cyl(BLACK, 0.3, 0.03, -1.35 + 0.9 * k, 6.36, s, 12)
    R.cyl(CHROME, 0.9, 0.3, 2.6, 1.9, 0, 20, lying="x"); R.cyl(DARK, 0.5, 0.36, 2.62, 3.6, 0, 16, lying="x")
    R.pop()


# ------------------------------------------------------------------ the test cell
def cell_room(R, W, H):
    R.group = "base"
    # acoustic panels between the columns, on three walls
    def foam(w, h, x, y, z, ry):
        R.push(at(x, y, z, ry)); R.box(GALV, w, h, 0.3, 0, 0, 0.1, r=0.04, cut=4)
        a, b = int(w / 1.5), int(h / 1.5)
        for i in range(a):
            for j in range(b):
                px, py = -w / 2 + w / a * (i + 0.5), -h / 2 + h / b * (j + 0.5)
                hx, hy = w / a * 0.5, h / b * 0.5
                c = [(-hx, -hy, 0.26), (hx, -hy, 0.26), (hx, hy, 0.26), (-hx, hy, 0.26)]
                r = [(-hx * 0.96, 0, 0.95), (hx * 0.96, 0, 0.95)] if (i + j) % 2 else [(0, -hy * 0.96, 0.95), (0, hy * 0.96, 0.95)]
                q = [(c[0], c[1], r[1], r[0]), (c[2], c[3], r[0], r[1])] if (i + j) % 2 else [(c[1], c[2], r[1], r[0]), (c[3], c[0], r[0], r[1])]
                t = [(c[1], c[2], r[1]), (c[3], c[0], r[0])] if (i + j) % 2 else [(c[0], c[1], r[0]), (c[2], c[3], r[1])]
                for f in q + t:
                    f = np.array(f) + (px, py, 0); n = np.cross(f[1] - f[0], f[2] - f[0]); n /= np.linalg.norm(n)
                    R.add(f, [n] * len(f), [(0, 1, 2), (0, 2, 3)] if len(f) == 4 else [(0, 1, 2)], FOAM)
        R.pop()
    for z in (-23.0, -8.0, 8.0, 23.0):
        foam(12.5, 13.0, -W / 2 + 0.7, 16.2, z, PI / 2)
        if z > -20:
            foam(12.5, 13.0, W / 2 - 0.7, 16.2, z, -PI / 2)
    # the control room window, in a deep frame, the desk and screens lit behind it
    ww, wh, wy, wx = W * 0.46, H * 0.30, H * 0.52, -W * 0.16
    R.push(at(wx, wy, -D / 2 + 0.6))
    for s in (-1, 1):
        R.box(DSTEEL, ww + 2.4, 1.1, 1.2, 0, s * (wh / 2 + 0.55), 0.3, r=0.08, cut=3); R.box(DSTEEL, 1.1, wh + 0.1, 1.2, s * (ww / 2 + 0.55), 0, 0.3, r=0.08)
        R.box(DSTEEL, 0.5, wh, 0.8, s * ww / 6, 0, 0.3, r=0.05)
    R.sheet(Mat(0x111A22, 0.12), ww, wh, 2.0, 0, 0, 0.12)
    for k, (x, w, m) in enumerate(((-11.5, 4.6, SCRB), (-6.4, 3.4, SCRG), (-1.6, 4.6, SCRB), (4.0, 4.2, SCRA), (9.0, 3.6, SCRB))):
        R.quad(m, w, w * 0.58, x, -0.7 + 0.25 * (k % 2), 0.16); R.quad(BLACK, w + 0.4, w * 0.58 + 0.4, x, -0.7 + 0.25 * (k % 2), 0.14)
    R.quad(DARK, ww, 1.6, 0, -wh / 2 + 0.8, 0.2)
    R.quad(Mat(0xffffff, 0.4, 0, 0.5, 0xFFE2BC), 7.0, 0.35, -6, wh / 2 - 0.7, 0.16); R.quad(Mat(0xffffff, 0.4, 0, 0.5, 0xFFE2BC), 7.0, 0.35, 7, wh / 2 - 0.7, 0.16)
    R.pop()
    # instrument rack
    x, z = W * 0.30, -16.0
    R.push(at(x, 0, z))
    R.box(DARK, 7.0, 19.6, 6.0, 0, 10.2, 0, r=0.15); R.box(BLACK, 6.3, 18.6, 0.1, 0, 10.2, 3.02, r=0.02)
    for s in (-1, 1):
        for e in (-1, 1):
            caster(R, s * 2.8, e * 2.3, 0.28)
        R.box(LGREY, 0.3, 18.6, 0.14, s * 3.05, 10.2, 3.1, r=0.03)
    y = 1.4
    for k, (h, kind) in enumerate(((3.0, 0), (1.6, 1), (3.4, 2), (1.6, 1), (3.4, 2), (2.2, 3), (1.6, 1), (1.4, 0))):
        R.box(GREY if kind else DSTEEL, 5.7, h - 0.12, 0.24, 0, y + h / 2, 3.12, r=0.04, skip="-z")
        if kind == 1:
            for q in range(8):
                R.cyl((LEDG, LEDG, LEDA, LEDG, LEDR, LEDG, LEDG, LEDA)[(q + k) % 8], 0.09, 0.08, -2.2 + 0.36 * q, y + h * 0.66, 3.26, 8, lying="z")
                R.cyl(BLACK, 0.17, 0.14, -2.2 + 0.62 * q, y + h * 0.3, 3.28, 10, lying="z")
        elif kind == 2:
            R.quad((SCRG, SCRA)[k // 3 % 2], 3.4, 2.3, -0.9, y + h / 2, 3.25)
            for q in range(6):
                R.cyl(BLACK, 0.2, 0.2, 1.5 + 0.7 * (q % 2), y + 0.8 + 0.85 * (q // 2), 3.3, 10, lying="z")
        elif kind == 3:
            for q in range(4):
                R.cyl(WHITE, 0.62, 0.1, -2.0 + 1.34 * q, y + h / 2, 3.24, 18, lying="z"); R.cyl(BLACK, 0.7, 0.08, -2.0 + 1.34 * q, y + h / 2, 3.22, 18, lying="z"); R.box(RED, 0.05, 0.5, 0.02, -2.0 + 1.34 * q + 0.1, y + h / 2 + 0.15, 3.3, r=0.0, rz=-0.5 - 0.3 * q)
        else:
            for q in range(5):
                R.box(BLACK, 4.8, 0.1, 0.04, 0, y + 0.5 + (h - 1.0) * q / 4, 3.25, r=0.0)
        y += h
    R.pop()
    # wall tray of cables from the rack, dropping to the bed
    R.box(GALV, 1.6, 0.2, 9.0, x - 4.6, 0.12, -9.0, r=0.03)
    for s in (-0.5, -0.17, 0.17, 0.5):
        R.tube(BLACK if s < 0.3 else BLUE, [(x - 4.6 + s, 0.4, -14.0), (x - 4.6 + s, 0.34, -6.0), (x - 6.5 + s, 0.6, -2.6), (9.1, 1.9, -1.4 + s)], 0.15, 6, smooth=4)
    R.box(DSTEEL, 1.3, 1.9, 2.4, 8.6, 1.9, -1.4, r=0.08); R.box(LGREY, 0.08, 1.3, 1.8, 9.27, 1.9, -1.4, r=0.02)   # the plug box on the bed's edge
    R.tube(BLACK, [(x - 3.4, 3.0, -14.5), (x - 4.6, 1.6, -14.4), (x - 4.6, 0.4, -13.6)], 0.4, 8, smooth=4)
    bed(R)
    R.push(at(0, 0, 0)); hood(R, W * 0.34, -8.0, H - 11.5, 1.9); R.pop()
    # exhaust pipes: a pair of flexible hoses on the back wall, coolant columns, fuel cart
    for k, xx in enumerate((W * 0.13, W * 0.17)):
        R.lathe(GALV, sum([[(0.62, 0.45 * i), (0.74, 0.45 * i + 0.22)] for i in range(40)], [])[::-1], 14, xx, 4.0, -D / 2 + 1.6); R.cyl(DSTEEL, 0.9, 0.6, xx, 3.7, -D / 2 + 1.6, 14)
    for k in range(2):
        cx = -W * 0.36 + 3.4 * k
        R.cyl(WHITE, 1.1, 9.0, cx, 6.6, 27.5, 20); R.cyl(BLUE, 1.2, 0.5, cx, 11.3, 27.5, 20); R.cyl(BLUE, 1.2, 0.5, cx, 2.0, 27.5, 20); R.cyl(DSTEEL, 0.5, 1.8, cx, 0.9, 27.5, 10)
        R.tube(BLUE, [(cx, 11.6, 27.5), (cx, 13.6, 28.5), (cx, 14.0, 33.6)], 0.4, 10, smooth=4)
    R.push(at(-W / 2 + 8.0, 0, -10.0, PI / 2))
    R.box(CLAY, 6.0, 0.4, 3.6, 0, 1.2, 0, r=0.06); R.box(CLAY, 6.0, 0.3, 3.6, 0, 6.4, 0, r=0.06)
    for s in (-1, 1):
        for e in (-1, 1):
            caster(R, s * 2.5, e * 1.4, 0.45); R.box(CLAY, 0.3, 5.4, 0.3, s * 2.8, 3.8, e * 1.6, r=0.03)
    jug(R, -1.6, 1.4, 0, 0.1, YEL); jug(R, 0.4, 1.4, 0.2, -0.1, YEL); R.lathe(RED, [(0, 3.0), (0.5, 2.9), (1.2, 2.5), (1.2, 0)], 18, 1.9, 1.4, 0)
    R.box(DARK, 2.0, 1.5, 1.4, -1.6, 7.3, 0, r=0.1); R.cyl(LGREY, 0.6, 1.5, 0.6, 7.4, 0, 14); R.tube(RUBBER, [(1.2, 7.0, 0), (2.4, 7.6, 0.6), (2.6, 5.0, 1.9), (2.0, 2.0, 2.2)], 0.16, 6, smooth=4)
    R.pop()
    carton(R, W * 0.30 + 8.2, 0, -27.0, 3.8, 2.8, 3.2, 0.2); tote(R, W * 0.30 + 8.0, 0, -21.5, -0.1, GREY, 4.0, 2.3, 3.0)
    # yellow bollards at the bed's corners
    for sx in (-1, 1):
        R.lathe(YEL, [(0, 4.2), (0.45, 4.1), (0.62, 3.8), (0.62, 0)], 14, sx * 10.6, 0, 14.6); R.cyl(BLACK, 0.64, 0.6, sx * 10.6, 3.1, 14.6, 14, caps=False)
    for x in (-W * 0.28, 0, W * 0.28):
        for z in (-13.0, 13.0):
            R.box(LGREY, 9.0, 0.5, 9.0, x, H - 1.0, z, r=0.08, cut=3)
            for a in (0, 1):
                for b in (0, 1):
                    R.box(TUBEC, 4.0, 0.12, 4.0, x - 2.1 + 4.2 * a, H - 1.3, z - 2.1 + 4.2 * b, r=0.03, skip="+y")
    for x, z, w, d in ((0, -14.4, W * 0.7, 0.5), (0, 14.4, W * 0.7, 0.5), (-W * 0.35, 0, 0.5, 29.3), (W * 0.35, 0, 0.5, 29.3)):   # painted lines
        R.box(BLUE, w, 0.05, d, x, 0.01, z, r=0.0, skip="-y")
    # a drain in the tile
    dx, dz = -W * 0.22, 19.0
    R.box(STEEL, 6.4, 0.12, 6.4, dx, 0.06, dz, r=0.03, skip="-y"); R.box(BLACK, 5.7, 0.04, 5.7, dx, 0.12, dz, r=0.0, skip="-y")
    for b in range(10):
        R.box(STEEL, 5.7, 0.1, 0.26, dx, 0.16, dz - 2.6 + 0.58 * b, r=0.0, skip="-y")


def bed(R):
    """the dyno bedplate (buildDynoBed in src/vis/garage.js draws the same one in photo mode): top at 1.2"""
    R.box(GREY, 17.2, 0.72, 27.2, 0, 0.36, 0, r=0.1); R.box(IRON, 16.0, 0.5, 26.0, 0, 0.93, 0, r=0.05, cut=1.6)
    for k in range(7):
        R.box(BLACK, 0.36, 0.02, 25.4, -6 + 2 * k, 1.18, 0, r=0.0, skip="-y")
        for s in (-0.22, 0.22):
            R.box(STEEL, 0.08, 0.03, 25.4, -6 + 2 * k + s, 1.19, 0, r=0.0, skip="-y")
    for sx in (-1, 1):
        for sz in (-1, 1):
            R.cyl(RUBBER, 0.6, 0.3, sx * 8.3, 0.15, sz * 13.2, 14); R.cyl(STEEL, 0.2, 0.12, sx * 7.6, 1.25, sz * 12.4, 6)


# ------------------------------------------------------------------ the trophy room (src/vis/trophy.js), drawn in metres
OAK = [Mat(h, 0.5) for h in (0x7A5A42, 0x6E503A, 0x836249, 0x644833, 0x755640)]
PANEL = Mat(0x5F4431, 0.45)
RAIL = Mat(0x85593A, 0.42)
GREENW = Mat(0x55655F, 0.85)
CEIL = Mat(0x5E4230, 0.7)
LEATH = Mat(0x5A3220, 0.5)
SPOT = Mat(0xFFFFFF, 0.4, 0.0, 1.0, 0xFFE4C4)
LEDW = Mat(0xFFFFFF, 0.4, 0.0, 0.8, 0xFFE0BC)
GLASS = Mat(0x11181C, 0.08)
POWER.update({id(SPOT): 1700.0, id(LEDW): 40.0})


def trophy_room(R):
    """shelves at 0.98, 1.52 and 2.12 m on the back wall (z = -3), slips on the left wall, the medal board on the right one, engines on
    the rug at z = 1.25: everything the player wins is the game's own and stands in this"""
    M = np.diag([8.4, 8.4, 8.4, 1.0]); R.push(M); R.cut = 0.42; R.group = "base"
    W, H, z0, z1 = 10.0, 3.6, -3.0, 9.0
    zc, DD = (z0 + z1) / 2, z1 - z0

    def bx(m, w, h, d, x, y, z, r=0.006, **k):
        R.box(m, w, h, d, x, y, z, r=r, **k)

    rnd = np.random.default_rng(5)
    n = 62; pw = W / n                                 # an oak floor, boards of all lengths
    for i in range(n):
        z = z0 - rnd.uniform(0, 1.6)
        while z < z1:
            L = rnd.uniform(1.2, 2.6); a, b = max(z, z0), min(z + L, z1)
            if b - a > 0.02:
                m = shade(OAK[rnd.integers(5)], rnd.uniform(0.85, 1.12))
                R.sheet(m, pw - 0.004, b - a - 0.004, 0.36, -W / 2 + pw * (i + 0.5), 0, (a + b) / 2, 0, -PI / 2)
            z += L
    R.quad(BLACK, W, DD, 0, -0.004, zc, 0, -PI / 2)
    sides = [(W, 0, z0, 0.0), (DD, -W / 2, zc, PI / 2), (DD, W / 2, zc, -PI / 2), (W, 0, z1, PI)]
    for w, x, z, ry in sides:
        R.push(at(x, 0, z, ry))
        R.sheet(GREENW, w, H - 0.9, 0.2, 0, 0.9 + (H - 0.9) / 2, 0.0)
        bx(PANEL, w, 0.9, 0.03, 0, 0.45, 0.012, skip="-y-z"); bx(RAIL, w, 0.05, 0.075, 0, 0.92, 0.035); bx(RAIL, w, 0.13, 0.05, 0, 0.065, 0.03, skip="-y-z"); bx(RAIL, w, 0.09, 0.07, 0, H - 0.045, 0.03, r=0.02, skip="+y-z")
        k = round(w / 0.62)
        for i in range(k):                             # raised panels
            u = -w / 2 + w * (i + 0.5) / k
            bx(shade(PANEL, 1.25), w / k - 0.13, 0.56, 0.02, u, 0.50, 0.03, r=0.007, skip="-z")
            bx(shade(PANEL, 0.7), w / k - 0.07, 0.62, 0.008, u, 0.50, 0.027, r=0.0, skip="-z")
        R.pop()
    R.sheet(CEIL, W, DD, 0.6, 0, H, zc, 0, PI / 2)
    for i in range(24):
        bx(shade(CEIL, 0.9 + 0.2 * ((i * 7) % 3)), W, 0.02, 0.47, 0, H - 0.012, z0 + 0.25 + 0.5 * i, r=0.004, cut=1.2, skip="+y")
    for z in (-1.2, 2.0, 5.2, 8.0):
        bx(RAIL, W, 0.24, 0.24, 0, H - 0.13, z, r=0.012)
        for x in (-4.86, 4.86):
            bx(DSTEEL, 0.02, 0.3, 0.3, x, H - 0.2, z)
    # the shelves: thick oak on steel brackets, a lit strip under each
    for y in (0.98, 1.52, 2.12):
        bx(OAK[0], 8.4, 0.045, 0.34, 0, y - 0.0225, z0 + 0.175, r=0.006, cut=0.3)
        for b in range(-4, 5, 2):
            bx(DSTEEL, 0.03, 0.02, 0.30, b * 1.02, y - 0.055, z0 + 0.16); bx(DSTEEL, 0.03, 0.22, 0.02, b * 1.02, y - 0.15, z0 + 0.015)
            R.tube(DSTEEL, [(b * 1.02, y - 0.24, z0 + 0.02), (b * 1.02, y - 0.065, z0 + 0.28)], 0.009, 6)
        bx(LEDW, 8.2, 0.008, 0.014, 0, y - 0.05, z0 + 0.32, r=0.0, cut=0.5, skip="+y")
    # a long low cabinet under them, with doors and a worn top
    bx(PANEL, 8.3, 0.62, 0.42, 0, 0.38, z0 + 0.23, r=0.008, skip="-y-z"); bx(OAK[2], 8.44, 0.045, 0.48, 0, 0.71, z0 + 0.25, r=0.008); bx(BLACK, 8.2, 0.08, 0.38, 0, 0.04, z0 + 0.22, skip="-y-z")
    for i in range(12):
        x = -4.15 + 8.3 * (i + 0.5) / 12
        bx(shade(PANEL, 1.2), 0.66, 0.52, 0.02, x, 0.385, z0 + 0.445, r=0.007, skip="-z"); bx(shade(PANEL, 0.95), 0.50, 0.36, 0.012, x, 0.385, z0 + 0.455, r=0.005, skip="-z")
        R.cyl(BRASS, 0.012, 0.03, x + (0.27 if i % 2 == 0 else -0.27), 0.42, z0 + 0.47, 10, lying="z")
    # the sign's frame and two picture lamps over it; the medal board; the slips' picture rail
    for s in (-1, 1):
        bx(BRASS, 4.48, 0.03, 0.03, 0, 2.8 + s * 0.235, z0 + 0.012); bx(BRASS, 0.03, 0.5, 0.03, s * 2.225, 2.8, z0 + 0.012)
    for x in (-1.2, 1.2):
        R.tube(BRASS, [(x, 3.12, z0 + 0.01), (x, 3.2, z0 + 0.1), (x, 3.18, z0 + 0.24)], 0.008, 6, smooth=4); R.cyl(BRASS, 0.026, 0.7, x, 3.17, z0 + 0.25, 10, lying="x"); bx(LEDW, 0.62, 0.008, 0.022, x, 3.146, z0 + 0.245, r=0.0, skip="+y")
    bx(PANEL, 0.05, 1.24, 2.54, W / 2 - 0.028, 1.95, -0.6, cut=0.3)
    for s in (-1, 1):
        bx(RAIL, 0.07, 0.05, 2.62, W / 2 - 0.035, 1.95 + s * 0.63, -0.6); bx(RAIL, 0.07, 1.3, 0.05, W / 2 - 0.035, 1.95, -0.6 + s * 1.29)
    for z in (-1.3, 0.1):
        R.tube(BRASS, [(W / 2 - 0.01, 2.75, z), (W / 2 - 0.12, 2.85, z), (W / 2 - 0.25, 2.8, z)], 0.008, 6, smooth=4); R.cyl(BRASS, 0.024, 0.6, W / 2 - 0.26, 2.79, z, 10, lying="z"); bx(LEDW, 0.02, 0.008, 0.54, W / 2 - 0.255, 2.768, z, r=0.0, skip="+y")
    # pendant lamps where the live ones are, spots on a rail toward the shelves
    for x, z in ((-2.4, -1.6), (2.4, -1.6), (0.0, 1.6), (-2.8, 4.6), (2.8, 4.6)):
        R.cyl(BLACK, 0.007, 0.3, x, 3.46, z, 6); R.lathe(BLACK, [(0.0, 3.36), (0.05, 3.355), (0.07, 3.3), (0.22, 3.2), (0.225, 3.19)], 22, x, 0, z); R.lathe(BRASS, [(0.215, 3.19), (0.065, 3.29), (0, 3.3)], 22, x, 0, z)
        R.lathe(SPOT, [(0.0, 3.26), (0.03, 3.25), (0.045, 3.22), (0.03, 3.19), (0.0, 3.18)], 12, x, 0, z)
    # a rug with a border, under the engines
    R.sheet(Mat(0x3A1613, 0.95), 8.4, 2.2, 0.3, 0, 0.006, 1.25, 0, -PI / 2); R.sheet(Mat(0x8A6A3A, 0.95), 8.1, 1.9, 0.3, 0, 0.009, 1.25, 0, -PI / 2); R.sheet(Mat(0x5A2A24, 0.95), 8.0, 1.8, 0.25, 0, 0.012, 1.25, 0, -PI / 2)
    # behind the camera's opening spot: a sofa, a table made from an engine block, a window on the shop floor
    for sx in (-1, 1):
        R.push(at(sx * 3.7, 0, 5.2, -sx * PI / 2))
        bx(LEATH, 2.1, 0.22, 0.9, 0, 0.28, 0, r=0.05); bx(LEATH, 2.1, 0.55, 0.24, 0, 0.6, -0.36, r=0.08, rx=-0.15)
        for s in (-1, 1):
            bx(LEATH, 0.22, 0.42, 0.9, s * 1.05, 0.44, 0, r=0.07); bx(shade(LEATH, 1.12), 0.92, 0.16, 0.7, s * 0.48, 0.46, 0.06, r=0.05)
            for e in (-1, 1):
                R.cyl(PANEL, 0.03, 0.17, s * 1.0, 0.085, e * 0.36, 8)
        R.pop()
    R.push(at(0, 0, 5.3)); S = np.diag([0.28, 0.28, 0.28, 1.0]) @ at(0, 0, 0, 0.3)
    R.push(S); engine_block(R, 0, 0, 0, 0, Mat(0xA9502F, 0.4)); R.pop()
    for sx in (-1, 1):
        for sz in (-1, 1):
            R.cyl(CHROME, 0.02, 0.1, sx * 0.25, 0.66, sz * 0.35, 10)
    bx(GLASS, 1.3, 0.02, 0.8, 0, 0.72, 0, r=0.006); R.pop()
    R.push(at(0, 0, z1, PI))
    for i in range(6):
        x = -2.0 + 0.8 * i
        bx(BLACK, 0.78, 1.5, 0.05, x, 1.95, 0.02); R.quad(Mat(0xFFFFFF, 0.3, 0.0, 0.35, 0xFFC98F), 0.7, 1.42, x, 1.95, 0.05)
    R.pop()
    R.pop()


# ------------------------------------------------------------------ one room
def build(name):
    W, H, bay = ROOMS[name]
    R = Room()
    if name == "trophy":
        trophy_room(R)
        return R, W, H, bay
    cell = bay < 0
    shell(R, W, H, bay, cell)
    if cell:
        cell_room(R, W, H)
        monitor(R)
        return R, W, H, bay
    steelwork(R, W, H, bay)
    rollup_door(R, W, H)
    front_wall(R, W, H)
    R.group = "base"
    cols = 3 if bay >= 1 else 2
    for lz in range(2):
        for lx in range(cols):
            strip_light(R, (lx - (cols - 1) / 2) * (W / cols * 0.92), H - 3.8, -12 + lz * 22, 13.0)
    chest(R, -W / 2 + 7.5, -14.0)
    pump_drum(R, -W / 2 + 4.2, -19.9 - 0.3)
    for k in range(4):
        tyre(R, -W / 2 + 5.2 + 0.12 * (k % 2), 1.02 + 2.03 * k, -28.6 + 0.1 * (k % 3), 3.1, 2.0)
    tyre(R, -W / 2 + 10.6, 3.0, -D / 2 + 2.4, 3.05, 2.3, LGREY, flat=False)
    bench(R, W); pegboard(R, W); racking(R, W); corner_goods(R, W); left_wall(R, W, H); sign_frame(R, W, H)
    creeper(R, -14.2 - 1.2, 3.2, 0.95); lamp_stand(R, -12.8, 11.6); drain(R, -3.5, -17.0, 16.0); monitor(R)
    if bay >= 1:
        gantry(R, W, H)
    R.group = "drums"
    for k, m in enumerate((CLAY, BLUE, GREY)):
        drum(R, -W / 2 + 3.6 + 4.5 * k, 20.0 + 0.5 * (k % 2), m)
    R.group = "hoist"
    hoist(R, -W * 0.30, 17.0, 0.35 + PI)
    R.group = "dyno2"; up_dyno(R, W, False)
    R.group = "dyno3"; up_dyno(R, W, True)
    R.group = "shop1"; up_mill(R, W)
    R.group = "shop2"; up_cnc(R, W)
    R.group = "flow"; up_flow(R, W)
    R.group = "boost"; up_boost(R, W)
    up_prestige(R, W, H)
    return R, W, H, bay


UPS = ["dyno2", "dyno3", "shop1", "shop2", "flow", "boost", "prestige_display"]
STANDS_FOR = {"shop2": "drums", "shop1": "hoist"}           # what makes way for a bought machine


def arrays(R):
    v, n, c, pm, tri, grp = R.arrays()
    power = np.zeros(len(v)); glow = c.copy(); k = 0
    for m, cnt in R.mats:
        if m.emit:
            power[k:k + cnt] = POWER.get(id(m), 1.2 * m.emit); glow[k:k + cnt] = m.emit_rgb
        k += cnt
    return dict(v=v, n=n, c=c, pm=pm, tri=tri, grp=grp, power=power, glow=glow)


def eyes(W, H):
    """where the player's camera can be (camRoomR in src/vis/loop.js), a spread of points"""
    r = np.random.default_rng(3)
    if W == 84.0:                                          # the trophy room: trCamApply in src/vis/trophy.js
        return np.array([(x, y, z) for x in (-4.6, -2.0, 0.0, 2.0, 4.6) for y in (0.35, 1.4, 2.4, 3.2) for z in (-2.4, -0.5, 1.5, 4.0, 8.2)], float) * 8.4
    hx, hz0, hz1 = W / 2 - 10, -D / 2 + 10, D / 2 - 4
    p = [(x, y, z) for x in (-hx, 0, hx) for y in (5.0, 13.0, H - 6) for z in (hz0, 0, hz1) if not (x == 0 and z == 0)]
    p += [(r.uniform(-hx, hx), r.uniform(4.0, H - 6), r.uniform(hz0, hz1)) for _ in range(44)]
    p += [(0, 7, 14), (12, 14, 14), (-12, 14, 14), (12, 14, -12), (-12, 14, -12)]
    return np.array(p, float)


def look(name, out, views):
    """a quick render to judge the shapes and the light by"""
    R, W, H, bay = build(name); A = arrays(R)
    sc = reset()
    mats = {p: material("m%g" % p, p, True) for p in np.unique(A["power"])}
    hide = set(sum(([g] for g in ("dyno3", "drums", "hoist") if LOOK_UP), [])) if LOOK_UP else set(UPS)
    mesh("room", A, np.nonzero(~np.isin(A["grp"], list(hide)))[0], mats)
    if name != "trophy":
        floor(sc, W)
    sc.cycles.samples = 20; sc.cycles.use_denoising = True
    cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
    sc.render.resolution_x, sc.render.resolution_y = 760, 470
    sc.render.image_settings.file_format = "JPEG"
    sc.view_settings.view_transform = "AgX"; sc.view_settings.exposure = LOOK_EV
    from mathutils import Vector
    for k, (eye, tgt, fov) in enumerate(views):
        e, t = Vector(B3(eye)), Vector(B3(tgt))
        co.location = e; co.rotation_euler = (t - e).to_track_quat("-Z", "Y").to_euler(); cam.angle = math.radians(fov)
        sc.render.filepath = "%s_%s_%d.jpg" % (out, name, k); bpy.ops.render.render(write_still=True)


def floor(sc, W):
    me = bpy.data.meshes.new("floor"); a, b = W / 2 + 0.0, D / 2
    me.from_pydata([(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name="uv")
    for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = q
    m = bpy.data.materials.new("floor"); m.use_nodes = True
    n = m.node_tree.nodes["Principled BSDF"]; n.inputs["Base Color"].default_value = (0.17, 0.165, 0.155, 1); n.inputs["Roughness"].default_value = 0.6
    me.materials.append(m)
    ob = bpy.data.objects.new("floor", me); sc.collection.objects.link(ob)
    return ob


SAMPLES = 80                                             # each corner gets this many from every triangle that meets there
LIGHT_MAX = 6.0                                          # light is kept as the square root of 0..LIGHT_MAX in one byte a colour


def light(A, sel, mats):
    """what falls on every corner of the triangles `sel`: baked on a copy nothing else can see, each corner pulled a little into its
    own face and lifted off it, so one that sits in a joint or against its neighbour does not go black"""
    v, n, tri = A["v"], A["n"], A["tri"][sel]
    idx, inv = np.unique(tri.ravel(), return_inverse=True); t = inv.reshape(-1, 3)
    p, q = v[idx], n[idx]
    fn = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); ar = np.linalg.norm(fn, axis=1); fn /= np.maximum(ar[:, None], 1e-12)
    pull, wt = np.zeros_like(p), np.zeros(len(p)); cen = p[t].mean(1)
    for k in range(3):                                     # only the faces that point the way the corner does, not the softened edges
        w = ar * (np.einsum("ij,ij->i", fn, q[t[:, k]]) > 0.97)
        np.add.at(pull, t[:, k], w[:, None] * (cen - p[t[:, k]])); np.add.at(wt, t[:, k], w)
    pull /= np.maximum(wt, 1e-9)[:, None]
    d = np.linalg.norm(pull, axis=1, keepdims=True); pull *= np.minimum(0.45, 0.3 / np.maximum(d, 1e-9))
    B = dict(A); B["v"] = v.copy(); B["v"][idx] = p + pull + q * 0.03
    ob, same = mesh("probe", B, sel, mats)
    assert (same == idx).all()
    for a in ("diffuse", "glossy", "transmission", "shadow", "volume_scatter"):
        setattr(ob, "visible_" + a, False)
    me = ob.data
    me.attributes.active_color = me.color_attributes["light"]
    for o in bpy.context.scene.objects:
        o.select_set(o == ob)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, target="VERTEX_COLORS")
    a = np.empty(len(me.vertices) * 4, np.float32)
    me.color_attributes["light"].data.foreach_get("color", a)
    bpy.data.objects.remove(ob)
    return idx, even(p, q, settle(A, sel, idx, t, B["v"][idx], q, a.reshape(-1, 4)[:, :3].astype(float)))


def even(p, q, L, reach=3.2):
    """takes the speckle out: each corner is averaged with those round it on the same flat, less so with one much lighter or darker, so
    the edge of a real shadow stays. The second pass compares the light the first one evened out"""
    from mathutils.kdtree import KDTree
    tree = KDTree(len(p))
    for i, x in enumerate(p):
        tree.insert(x, i)
    tree.balance()
    a, b = [], []
    for i, x in enumerate(p):
        near = [j for _, j, _ in tree.find_n(x, 40)]
        a += [i] * len(near); b += near
    a, b = np.array(a), np.array(b); d = p[b] - p[a]
    m = (np.einsum("ij,ij->i", q[a], q[b]) > 0.95) & (np.abs(np.einsum("ij,ij->i", q[a], d)) < 0.12)
    a, b, d = a[m], b[m], d[m]; w = np.exp(-(d * d).sum(1) / (2 * reach * reach / 2.2))
    G = L
    for tol in (0.7, 0.35):
        g = np.log(G.mean(1) + 0.02); k = w * np.exp(-((g[a] - g[b]) / tol) ** 2 / 2)
        s, c = np.zeros_like(L), np.zeros(len(L)); np.add.at(s, a, L[b] * k[:, None]); np.add.at(c, a, k); G = np.where(c[:, None] > 0, s / np.maximum(c, 1e-9)[:, None], L)
    return G


def settle(A, sel, idx, t, p, q, L):
    """a corner still buried in something takes the light of its neighbours that are not"""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromPolygons([tuple(x) for x in A["v"]], [tuple(x) for x in A["tri"][A["room"]]], all_triangles=True)
    hid = np.array([tree.ray_cast(Vector(a), Vector(b), 0.4)[0] is not None for a, b in zip(p, q)])
    e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
    L = L.copy(); ok = ~hid
    for _ in range(6):
        s, c = np.zeros_like(L), np.zeros(len(L)); m = ok[e[:, 1]]
        np.add.at(s, e[m, 0], L[e[m, 1]]); np.add.at(c, e[m, 0], 1.0)
        f = ~ok & (c > 0)
        if not f.any():
            break
        L[f] = s[f] / c[f][:, None]; ok |= f
    return L


def floor_light(sc, ob, W, name):
    from PIL import Image, ImageFilter
    w = 560; h = round(w * D / W)
    img = bpy.data.images.new("fl", w, h, float_buffer=True); img.colorspace_settings.name = "Non-Color"
    nt = ob.data.materials[0].node_tree
    nd = nt.nodes.new("ShaderNodeTexImage"); nd.image = img; nt.nodes.active = nd
    for o in sc.objects:
        o.select_set(o == ob)
    bpy.context.view_layer.objects.active = ob
    sc.cycles.samples = 110
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, target="IMAGE_TEXTURES", margin=4)
    p = np.array(img.pixels[:], np.float32).reshape(h, w, 4)[::-1, :, :3]
    q = np.sqrt(np.clip(p / LIGHT_MAX, 0, 1)) * 255
    im = Image.fromarray(np.uint8(np.round(q))).filter(ImageFilter.GaussianBlur(1.0))
    im.save(os.path.join(ROOT, "tex", "rl-%s.jpg" % name), quality=88, subsampling=0, progressive=True)


def write(name, W, H, A, parts):
    """gzip of: a JSON line, then per part its corners (positions, slopes, light, which paint) and triangles, each as differences"""
    import gzip
    import json
    pal, blobs, head = [], [], []
    seen = {}
    for g, idx, tri, L in parts:
        v = np.round(A["v"][idx] * 256).astype(np.int32)
        n = np.round(A["n"][idx] * 127).astype(np.int32)
        l8 = np.round(np.sqrt(np.clip(L / LIGHT_MAX, 0, 1)) * 255).astype(np.int32)
        srgb = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 1e-9), 1 / 2.4) - 0.055)
        emit = A["pm"][idx, 2]
        base = np.where(emit[:, None] > 0, A["glow"][idx], A["c"][idx])
        key = np.round(np.concatenate([srgb(base) * 255, A["pm"][idx, :2] * 255, emit[:, None] * 255], 1)).astype(int)
        pid = np.array([seen.setdefault(tuple(k), len(seen)) for k in key.tolist()])
        # corners in the order the triangles first use them, so neighbours sit together
        order, first = np.unique(tri.ravel(), return_index=True); order = order[np.argsort(first)]
        new = np.empty(len(idx), int); new[order] = np.arange(len(order)); t = new[tri]
        v, n, l8, pid = v[order], n[order], l8[order], pid[order]
        diff = lambda a: np.diff(a, axis=0, prepend=np.zeros((1,) + a.shape[1:], a.dtype))
        blobs += [diff(v).T.astype("<i2" if np.abs(diff(v)).max() < 32768 else "<i4").tobytes(), n.T.astype(np.int8).tobytes(), diff(l8).T.astype(np.uint8).tobytes(), pid.astype(np.uint8).tobytes()]
        ti = np.diff(t.ravel(), prepend=0).astype("<i2" if len(order) < 32768 else "<i4").tobytes()
        ti = np.frombuffer(ti, np.uint8).reshape(-1, 2 if len(order) < 32768 else 4).T.tobytes()
        blobs.append(ti)
        head.append(dict(g=g, v=len(order), t=len(t), w=2 if len(order) < 32768 else 4))
    assert len(seen) < 256, len(seen)
    pal = [list(k) for k in seen]
    j = json.dumps(dict(W=W, D=D, H=H, max=LIGHT_MAX, pal=pal, parts=head), separators=(",", ":")).encode()
    out = os.path.join(ROOT, "models", "room-%s.bin" % name)
    j += b" " * (-(len(j) + 1) % 4) + b"\n"
    with open(out, "wb") as f:
        f.write(gzip.compress(j + b"".join(blobs), 9, mtime=0))
    print(name, sum(h["v"] for h in head), "corners", sum(h["t"] for h in head), "triangles", os.path.getsize(out), "bytes")


def bake(name):
    R, W, H, bay = build(name); A = arrays(R)
    grp, E = A["grp"], eyes(W, H)
    where = lambda *g: np.nonzero(np.isin(grp, g))[0]
    base = where("wall", "base"); up = [g for g in UPS if (grp == g).any()]
    sc = reset(); sc.cycles.samples = SAMPLES
    mats = {p: material("m%g" % p, p, False) for p in np.unique(A["power"])}
    parts = []
    A["room"] = where("wall", "base", "drums", "hoist")
    room, _ = mesh("room", A, A["room"], mats)
    L = np.zeros((len(A["v"]), 3))
    if name == "trophy":                                   # its boards are shapes like the rest
        sc.cycles.samples = 240
        idx, l = light(A, A["room"], mats); L[idx] = l + (0.085, 0.078, 0.07)      # a little fill, or the ceiling over the lamps' shades is black
    else:
        fl = floor(sc, W)
        idx, l = light(A, A["room"], mats); L[idx] = l
        floor_light(sc, fl, W, name); sc.cycles.samples = SAMPLES
    bpy.data.objects.remove(room)
    for g in up:                                           # each machine lit in the room it will stand in
        A["room"] = np.concatenate([base, where(*[x for x in ("drums", "hoist") if STANDS_FOR.get(g) != x]), where(g)])
        a, _ = mesh("room", A, A["room"], mats)
        idx, l = light(A, where(g), mats); L[idx] = l
        bpy.data.objects.remove(a)
    for g in ["wall", "base", "drums", "hoist"] + up:
        own = where(g)
        if not len(own):
            continue
        if g != "wall":
            own = own[visible(A, base, own, E)]
        tri = A["tri"][own]; idx, inv = np.unique(tri.ravel(), return_inverse=True)
        parts.append((g, idx, inv.reshape(-1, 3), L[idx]))
    write(name, W, H, A, parts)


def mirror(name, out):
    """what chrome and paint mirror: the whole room from the middle of an engine on the stand, 360 by 180 degrees. Lights go to about
    16 times white: each colour is stored as log2(1 + 16 * light) / 8, which envPanoBuild in src/vis/core.js undoes (ENV_LOG)"""
    from PIL import Image
    R, W, H, bay = build(name); A = arrays(R)
    sc = reset(); mats = {p: material("m%g" % p, p, True) for p in np.unique(A["power"])}
    mesh("room", A, np.nonzero(~np.isin(A["grp"], UPS))[0], mats); floor(sc, W)
    cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
    co.location = B3((0.0, 9.5, 0.0)); co.rotation_euler = (PI / 2, 0, 0)          # level, looking at the back wall
    cam.type = "PANO"; cam.panorama_type = "EQUIRECTANGULAR"; cam.clip_start = 0.05
    w, h = 1024, 512
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.cycles.samples = 64; sc.cycles.use_denoising = True
    sc.render.image_settings.file_format = "OPEN_EXR"; sc.render.image_settings.color_depth = "32"
    sc.render.filepath = os.path.join(bpy.app.tempdir, name + ".exr")
    bpy.ops.render.render(write_still=True)
    a = np.empty(w * h * 4, np.float32); bpy.data.images.load(sc.render.filepath).pixels.foreach_get(a)
    a = np.clip(np.nan_to_num(a.reshape(h, w, 4)[::-1, :, :3]), 0, None)
    enc = np.clip(np.log2(1 + 16 * a) / 8, 0, 1)
    Image.fromarray((enc * 255 + 0.5).astype(np.uint8)).save(os.path.join(ROOT, "tex", out), quality=86, optimize=True, subsampling=0)
    wt = np.cos(np.linspace(-PI / 2, PI / 2, h))[:, None]
    print(out, "mean light %.3f" % float(((a @ np.array([0.2126, 0.7152, 0.0722])) * wt).sum() / (wt.sum() * w)))


ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LOOK_UP, LOOK_EV = "--up" in sys.argv, 0.0
TVIEWS = [((0, 14, 50), (0, 12, -20), 60), ((20, 14, 12), (-38, 12, -8), 65), ((-10, 14, -10), (4, 9, 60), 70), ((6, 14, 4), (0, 13, -25), 46)]
VIEWS = [((26, 17, 24), (-6, 9, -6), 60), ((-24, 16, 24), (14, 11, -8), 60), ((-20, 16, -22), (8, 9, 20), 65), ((24, 17, -20), (-20, 9, 14), 60)]
if __name__ == "__main__":
    names = [a for a in sys.argv[1:] if not a.startswith("--")] or list(ROOMS)
    for nm in names:
        if "--look" in sys.argv:
            vs = [int(a[7:]) for a in sys.argv if a.startswith("--view=")]
            look(nm, os.environ.get("LOOK_OUT", "/tmp/look"), [(TVIEWS if nm == "trophy" else VIEWS)[i] for i in vs] if vs else VIEWS)
        elif "--mirror" in sys.argv:
            mirror(nm, {"shop0": "env-workshop.jpg", "cell": "env-testcell.jpg"}[nm])
        else:
            bake(nm)
