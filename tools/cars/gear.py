#!/usr/bin/env python3
"""What a race car wears that is not its body: injector hats, scoops, the supercharger, the parachute packs, the driver, a turbo's
mouth. Each piece stands on its own origin (what it bolts to), +x forward, y up, both halves in the file. The game picks the
material (sc_gear, src/vis/car-gear.js). See docs/CARS.md.

  python3.11 tools/cars/gear.py                    # writes models/car-gear.glb"""
from carlib import *
from carlib import _grid, _chains, _thin, _corners, _shade

C = curve
same = lambda v: lambda x: v + 0 * x


def rnd(u, v, w, h, r):
    """A rounded rectangle about 0: half sizes w, h."""
    a, b = abs(u) - w + r, abs(v) - h + r
    return np.minimum(np.maximum(a, b), 0) + np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2) - r


def duct(x, y, z, mid, w, h, r, x0, x1, e=.012):
    """A tube along x whose rounded-rectangle section changes with x: mid height, half width, half height, corner radius."""
    d = slope(lambda a, b, c: rnd(c, b - mid(a), w(a), h(a), np.minimum(r(a), np.minimum(w(a), h(a)) - .001)))(x, y, z)
    return rint(d, np.maximum(x0 - x, x - x1), e)


# ------------------------------------------------------------------------------------------------ hats and scoops
def hat(x, y, z):
    """The injector hat on a nitro blower: a rolled wide mouth leaning forward, the back swept down to the case."""
    m = lambda g: duct(x, y, z, C((-.30, .10), (-.16, .165), (.05, .235), (.27, .27)), C((-.30, .135), (-.1, .165), (.27, .182)), C((-.30, .075), (-.16, .135), (.05, .155), (.27, .135)),
                       C((-.3, .07), (.27, .075)), -.29, .27 + .10 * 0, .035) + g
    d = rint(m(0), x - (.235 + .22 * (y - .27)), .010)
    d = union(d, box(x, y, z, (-.02, .05, 0), (.21, .06, .145), .03), k=.05)
    d = rint(d, -y, .004)
    lip = duct(x, y, z, same(.27), same(.19), same(.144), same(.08), -9, 9)
    d = union(d, np.maximum(abs(lip) - .010, abs(x - (.228 + .22 * (y - .27))) - .012) - .004, k=.012)
    d = cut(d, np.maximum(m(.016), -.10 - x), k=.008)
    return union(d, rint(abs(x + .02) - .235, rint(abs(z) - .165, abs(y - .008) - .010, .004), .02), k=.006)


def hatb(x, y, z):
    """Its butterflies: four blades on one shaft, half open, and the linkage outside."""
    d = cyl(x, y, z, "z", (.175, .27), .009, -.215, .215, .002)
    q = np.abs(z) - .083; q = np.abs(q) - .041
    a, b = (x - .175) * .30 + (y - .27) * .954, (y - .27) * .30 - (x - .175) * .954
    d = union(d, rint(rint(abs(a) - .112, abs(q) - .036, .02), abs(b) - .003, .002), k=.004)
    d = union(d, box(x, y, z, (.175, .27, 0), (.012, .125, .004), .002), k=.002)
    for s in (-1, 1):
        d = union(d, box(x, y, z, (.175, .27, s * .083), (.012, .125, .003), .002), k=.002)
    return union(d, capsule(x, y, z, (.175, .27, -.21), (.12, .20, -.21), .012, .008), k=.004)


def bug(x, y, z):
    """The Pro Mod's lower hat: three round throats side by side under a peaked brow."""
    d = duct(x, y, z, C((-.27, .085), (-.1, .135), (.1, .165), (.25, .175)), C((-.27, .13), (0, .17), (.25, .205)), C((-.27, .06), (-.1, .112), (.1, .125), (.25, .105)), C((-.27, .055), (.25, .07)), -.27, .25, .03)
    d = rint(d, x - (.215 + .30 * (y - .17)), .008)
    d = rint(union(d, box(x, y, z, (-.02, .04, 0), (.20, .05, .145), .025), k=.05), -y, .004)
    q = np.minimum(abs(z), abs(abs(z) - .128))
    r = np.sqrt(q * q + (y - .178) ** 2)
    d = union(d, np.maximum(abs(r - .064) - .007, abs(x - .225) - .025) - .003, k=.010)
    d = cut(d, np.maximum(r - .060, .165 - x), k=.010)
    return union(d, rint(abs(x + .02) - .225, rint(abs(z) - .16, abs(y - .008) - .010, .004), .02), k=.006)


def bugb(x, y, z):
    d = cyl(x, y, z, "z", (.16, .178), .007, -.225, .225, .002)
    q = np.minimum(abs(z), abs(abs(z) - .128)); a, b = (x - .16) * .45 + (y - .178) * .893, (y - .178) * .45 - (x - .16) * .893
    return union(d, np.maximum(np.sqrt(q * q + a * a) - .056, abs(b) - .003), k=.003)


def scoop(x, y, z):
    """A Pro Stock scoop: a tall mouth out in the clean air, a long tail falling to the hood. x = 0 is over the intake."""
    d = duct(x, y, z, C((-.95, -.02), (-.5, .06), (0, .13), (.36, .175)), C((-.95, .10), (-.5, .165), (.0, .20), (.36, .205)), C((-.95, .03), (-.5, .10), (0, .145), (.36, .10)), C((-.95, .03), (0, .085), (.36, .06)), -.95, .40, .02)
    neck = duct(x, y, z, same(0), C((-.7, .06), (-.3, .15), (.2, .17), (.34, .13)), same(.12), same(.05), -.75, .33, .06)
    d = union(rint(d, x - (.35 + .28 * (y - .17)), .008), neck, k=.05)
    m = duct(x, y, z, C((-.3, .13), (.36, .175)), C((-.3, .15), (.36, .193)), C((-.3, .07), (.36, .088)), same(.055), -.22, 9, .02)
    return rint(cut(d, m, k=.010), -.06 - y, .004)


def cowl(x, y, z):
    """The outlaw's scoop: low, wide, open at the windscreen end."""
    h = C((-.52, .125), (-.3, .13), (0, .115), (.3, .06), (.50, .0), (.60, -.05))
    w = C((-.52, .34), (0, .33), (.3, .27), (.52, .16), (.60, .08))
    d = slope(lambda a, b, c: rint(c - w(a) - .06 * np.clip(.06 - b, 0, .1), b - h(a) + .02 * (c / .33) ** 2, .045))(x, y, abs(z))
    d = rint(d, -.50 - x, .010)
    d = union(d, rint(np.maximum(abs(z) - .10 - .10 * np.clip(-x, -.3, .4), abs(x + .02) - .40), y - h(x) - .012, .010), k=.03)
    d = cut(d, rint(rint(abs(z) - .295, y - .098, .03), np.maximum(.030 - y, x + .30), .01), k=.010)
    return rint(d, -.06 - y, .004)


# ------------------------------------------------------------------------------------------------ the supercharger
def blower(x, y, z):
    """A 14-71 on its manifold: twin-lobe case with ribs, end plates and a drive snout. y = 0 is the manifold's foot."""
    c = lambda g: np.minimum(cyl(x, y, z, "x", (.225, -.088), .118 + g, -.40, .40, .01), cyl(x, y, z, "x", (.225, .088), .118 + g, -.40, .40, .01))
    d = union(c(0), box(x, y, z, (0, .225, 0), (.40, .118, .10), .01), box(x, y, z, (0, .335, 0), (.33, .018, .165), .008), box(x, y, z, (0, .115, 0), (.36, .02, .19), .008), k=.012)
    u = np.abs(((x + .36) / .08) % 1 - .5) * .08
    ribs = np.maximum(np.maximum(union(c(.016), box(x, y, z, (0, .225, 0), (.40, .134, .10), .01), k=.01), u - .011), abs(x) - .335)
    d = union(d, ribs, k=.003)
    for s in (-1, 1):
        e = np.maximum(rint(rnd(z, y - .225, .222, .134, .125), abs(x - s * .405) - .014, .005), -9)
        d = union(d, e, k=.004)
        a = np.arctan2(y - .225, abs(z) - .088)
        for k in range(5):
            q = -1.4 + k * .70
            d = union(d, cyl(x, y, abs(z), "x", (.225 + np.sin(q) * .119, .088 + np.cos(q) * .119), .008, s * .405 - .022, s * .405 + .022, .002), k=.002)
    d = union(d, cyl(x, y, z, "x", (.165, 0), .070, .40, .50, .012), cyl(x, y, z, "x", (.165, 0), .045, .48, .56, .006), k=.02)
    return rint(union(d, rint(abs(x) - .34, rint(abs(z) - (.15 + .25 * np.clip(y, 0, .1)), abs(y - .05) - .055, .015), .02), k=.01), -y, .003)


# ------------------------------------------------------------------------------------------------ the parachute
def bag(x, y, z):
    """A packed parachute: canvas laced over the lines, square with soft puffed sides. It hangs back from x = 0."""
    p = .010 * np.cos((y) * 30) * np.cos(z * 26)
    d = duct(-x, y, z, C((0, 0), (.30, -.012)), C((0, .098), (.12, .116), (.27, .10), (.31, .08)), C((0, .108), (.12, .128), (.27, .112), (.31, .09)), C((0, .035), (.3, .05)), 0, .30, .045) - p
    d = d + .004 * bump((x + .15) % .075, .0375, .012) - .002 * np.sin(x * 60 + y * 25) * np.cos(z * 40)
    return cut(d, np.maximum(rnd(z, x + .16, .006, .14, .004), .05 - y), k=.012)     # the seam its flaps lace up along


def strap(x, y, z):
    """Its webbing, the tether loop and the pilot chute's spring cap."""
    w = C((0, .098), (.12, .116), (.27, .10), (.31, .08)); h = C((0, .108), (.12, .128), (.27, .112), (.31, .09))
    s = slope(lambda a, b, c: rnd(c, b + .012 * np.clip(-a / .3, 0, 1), w(-a) + .010, h(-a) + .010, .05))(x, y, z)
    d = np.maximum(abs(s) - .004, np.minimum(abs(x + .07) - .013, abs(x + .22) - .013))
    d = np.minimum(d, cyl(x, y, z, "x", (-.012, 0), .062, -.330, -.295, .006))
    return np.minimum(d, cyl(x, y, z, "x", (-.012, 0), .030, -.342, -.30, .004))


def tray(x, y, z):
    """The launcher tube's mouth and its bracket, bolted to the car."""
    d = np.maximum(rint(abs(rnd(z, y, .125, .135, .045)) - .004, np.maximum(-.10 - x, x - .03), .002), -9)
    d = union(d, rint(rnd(z, y, .125, .135, .045), abs(x - .015) - .008, .002), k=.004)
    return union(d, box(x, y, z, (.03, 0, 0), (.02, .17, .05), .01), k=.01)


# ------------------------------------------------------------------------------------------------ the driver: the helmet's middle is 0
def _shell(x, y, z, g=0.0):
    d = np.sqrt((x / 1.10) ** 2 + (y / 1.03) ** 2 + (z / .90) ** 2) - .134 - g
    chin = rint(slope(lambda a, b, c: np.sqrt(((a - .035) / 1.22) ** 2 + (c / .92) ** 2) - .092 - .25 * np.clip(b + .03, -.06, .1))(x, y, z), abs(y + .072) - .055, .03) - g
    return union(d, chin, k=.05)


_eye = lambda x, y, z: rint(rint(np.maximum(-.008 - x, 0) * 9 - .001 + 0 * y, abs(y - .004 - .10 * np.clip(.1 - x, 0, .1)) - .040, .018), abs(z) - .132, .01)


def helm(x, y, z):
    d = _shell(x, y, z)
    d = union(d, np.maximum(_shell(x, y, z, .007), rint(abs(y + .118), x * 0 - .1, .001) - .007), k=.005)
    d = cut(d, np.maximum(_eye(x, y, z), -_shell(x, y, z, -.016)), k=.004)
    d = union(d, box(x, y, z, (-.075, .128, 0), (.055, .014, .045), .012), k=.02)           # the top air inlet
    for s in (-1, 1):
        d = union(d, cyl(x, y, z, "z", (.0, .012), .022, s * .118 - .010, s * .118 + .010, .004), k=.004)
    return rint(d, -.128 - y, .01)


def visor(x, y, z):
    return np.maximum(np.maximum(_shell(x, y, z, -.004), -_shell(x, y, z, -.010)), _eye(x, y, z) - .012)


def hans(x, y, z):
    """The neck collar, its two arms down the chest, and the belts."""
    y = y + .02
    r = np.sqrt((x + .05) ** 2 + (z / 1.05) ** 2)
    c = np.maximum(rint(abs(r - .112) - .010, abs(y + .135 + .10 * (x + .05)) - .045, .005), x - .03)
    d = c
    for s in (-1, 1):
        d = union(d, capsule(x, y, z, (-.01, -.185, s * .105), (.085, -.255, s * .088), .016, .012), k=.02)
        d = np.minimum(d, box(x, y, z, (.098, -.36, s * .078), (.008, .11, .024), .004))
    return np.minimum(d, cyl(x, y, z, "x", (-.47, 0), .035, .06, .125, .006))


def chest(x, y, z):
    """The suited chest and shoulders under the helmet, to the lap."""
    d = duct(y, x, z, C((-.62, .02), (-.40, -.005), (-.2, -.03)), C((-.62, .165), (-.40, .175), (-.25, .205), (-.18, .16), (-.14, .08)), C((-.62, .105), (-.40, .115), (-.25, .105), (-.14, .07)), C((-.62, .09), (-.14, .06)), -.60, -.13, .03)
    d = union(d, cyl(x, y, z, "y", (-.02, 0), .066, -.24, -.09, .02), k=.05)
    for s in (-1, 1):
        d = union(d, capsule(x, y, z, (-.02, -.235, s * .175), (.03, -.36, s * .235), .068, .056), k=.04)
    return d - .003 * np.sin(y * 55 + 6 * abs(z)) * step(-.2, -.35, y)


# ------------------------------------------------------------------------------------------------ a turbo's compressor wheel, 1 = the mouth's lip
def wheel(x, y, z):
    """The compressor wheel down the bore: long and short blades on a hub."""
    r = np.sqrt(y * y + z * z); a = np.arctan2(z, y); n = 7
    d = rint(r - C((-1.1, .5), (-.7, .28), (-.35, .15), (-.30, .10))(x), np.maximum(x + .33, -1.1 - x), .02)
    p = (a + (x + .4) * 1.5) * n / (2 * np.pi)
    for off, x0 in ((0, -.42), (.5, -.62)):
        q = abs((p + off) % 1 - .5) * 2 * np.pi / n * np.maximum(r, .05)
        d = np.minimum(d, np.maximum(np.maximum(q * .7 - .022, r - .69), np.maximum(x - x0, -1.1 - x)))
    return np.minimum(d, np.maximum(cyl(x, y, z, "x", (0, 0), .07, -.4, -.2, .02), -9))


# name: (solid, box, cell, triangles, crease angle)
G = dict(
    hat=(hat, (-.32, .34, -.02, .46, -.22, .22), .0075, 1500, 40), hatb=(hatb, (.08, .28, .13, .41, -.24, .24), .005, 420, 35),
    bug=(bug, (-.31, .32, -.02, .32, -.24, .24), .0070, 1500, 40), bugb=(bugb, (.10, .23, .10, .26, -.24, .24), .005, 260, 35),
    scoop=(scoop, (-1.0, .46, -.08, .32, -.24, .24), .0100, 900, 40), cowl=(cowl, (-.55, .65, -.08, .18, -.42, .42), .0100, 800, 40),
    blower=(blower, (-.45, .58, -.01, .37, -.24, .24), .0060, 2900, 32),
    bag=(bag, (-.36, .04, -.16, .16, -.15, .15), .0080, 460, 40), strap=(strap, (-.36, .04, -.17, .17, -.16, .16), .0045, 320, 35), tray=(tray, (-.12, .06, -.19, .19, -.15, .15), .0050, 240, 35),
    helm=(helm, (-.18, .18, -.15, .17, -.16, .16), .0060, 700, 40), visor=(visor, (-.02, .18, -.07, .08, -.15, .15), .0045, 160, 50), hans=(hans, (-.20, .15, -.52, -.05, -.16, .16), .0060, 360, 40),
    chest=(chest, (-.20, .16, -.64, -.06, -.33, .33), .0110, 420, 60),
    wheel=(wheel, (-1.12, -.18, -.75, .75, -.75, .75), .022, 700, 35))


def one(k):
    f, lim, cell, tris, ang = G[k]
    v, t = _grid(f, lim, cell)
    t, l, lock = _chains(v, t, np.zeros(len(t), int), .001)
    v, t, _ = _thin(v, t, l, lock, tris)
    n = _corners(f, v, t, ang).reshape(-1, 3); p = v[t].reshape(-1, 3)
    return k, p, n, np.clip(-.25 - p[:, 0], 0, 1) * .9 if k == "wheel" else _shade(f, p, n)


if __name__ == "__main__":
    import multiprocessing as mp
    with mp.Pool(3) as pool:
        out = pool.map(one, list(G), 1)
    pack(dict(name="gear", dense=0, pieces=out, decals=[], rows=[], meta={}), os.path.join(ROOT, "models", "car-gear.glb"))
