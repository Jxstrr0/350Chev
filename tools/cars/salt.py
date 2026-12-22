"""The salt flats cars: linerc and linern (the streamliner with a chisel or a needle nose), tank (the belly tank lakester) and
deuce (the '32 modified roadster). x = 0 is the rear axle, everything sits at its real height. Their sponsors, numbers and class
plates are sheets laid on the skin, named after their place in the salt livery picture (SL_ATL in src/vis/salt-cars.js).
python3.11 tools/cars/salt.py [linerc linern tank deuce]"""
from carlib import *                     # noqa: F401,F403

SIDE = lambda x, y, z: z > .08


def tube(yb, yt, hw, rt, rb):
    """A long body with a rounded-square section that changes along x: bottom, top, half width, upper and lower corner radius."""
    def d(x, y, z):
        lo, hi, w = yb(x), yt(x), np.maximum(hw(x), .004)
        h = np.maximum((hi - lo) / 2, .004); c = (hi + lo) / 2
        r = np.minimum(np.where(y > c, rt(x), rb(x)), np.minimum(w, h) * .98)
        a, e = z - (w - r), abs(y - c) - (h - r)
        return np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(e, 0) ** 2) + np.minimum(np.maximum(a, e), 0) - r
    return slope(d)


def blade(pts, t, edge=.10):
    """An upright fin in the middle of the car: outline in side view, t thick, thinning to its edges."""
    return lambda x, y, z: (lambda q: rint(q, abs(z) - t * np.clip(-q / edge, .22, 1) ** .6, .004))(poly(x, y, pts))


def studs(b, pts, view="side", when=SIDE, r=.0085):
    """Quarter-turn fasteners along a removable panel."""
    for u, v in pts:
        b.zone("satin", [(u - r, v - r), (u + r, v - r), (u + r, v + r), (u - r, v + r)], view, r * .9, when=when)


def liner(nose):
    b = Body("liner" + nose)
    N = 7.30 if nose == "c" else 7.55
    b.xR, b.xF, b.cabin, b.arch, b.bead = -2.55, N, False, [], 0
    b.lim = (-2.62, N + .04, .06, 1.20, 0, .56)
    b.cell, b.tris = .0125, 6400
    if nose == "c":
        b.top = curve((-2.55, .60), (-2.33, .765), (-1.8, .875), (-.9, .92), (.5, .92), (4.0, .92), (5.2, .84), (6.2, .59), (6.9, .325), (7.2, .225), (7.30, .185))
        b.bot = curve((-2.55, .32), (-2.33, .215), (-1.8, .135), (-.9, .11), (4.6, .11), (6.2, .118), (6.9, .135), (7.2, .152), (7.30, .165))
        b.wide = curve((-2.55, .15), (-2.45, .25), (-2.2, .36), (-1.7, .445), (-.9, .48), (4.8, .48), (6.0, .468), (6.8, .445), (7.15, .41), (7.26, .36), (7.30, .27))
        rt = curve((-2.55, .13), (-1.8, .21), (-.9, .20), (4.6, .20), (5.6, .17), (6.4, .10), (7.0, .05), (7.3, .02))
    else:
        b.top = curve((-2.55, .60), (-2.33, .765), (-1.8, .875), (-.9, .92), (.5, .92), (4.0, .92), (5.1, .86), (6.1, .70), (6.9, .50), (7.4, .375), (7.52, .345), (7.55, .325))
        b.bot = curve((-2.55, .32), (-2.33, .215), (-1.8, .135), (-.9, .11), (4.9, .11), (6.1, .145), (6.9, .205), (7.4, .268), (7.52, .292), (7.55, .310))
        b.wide = curve((-2.55, .15), (-2.45, .25), (-2.2, .36), (-1.7, .445), (-.9, .48), (4.8, .48), (5.5, .45), (6.3, .33), (6.9, .20), (7.4, .065), (7.52, .035), (7.55, .012))
        rt = curve((-2.55, .13), (-1.8, .21), (-.9, .20), (4.8, .20), (6.0, .23), (6.8, .16), (7.4, .06), (7.55, .012))
    b.belt = lambda x: b.top(x) - .06
    rb = lambda x: np.minimum(rt(x), .055 + .15 * step(5.0, 6.3, x) * (nose == "n"))
    body = tube(b.bot, b.top, b.wide, rt, rb)
    # the canopy runs back into a headrest and on down the spine
    ch = curve((1.0, .87), (1.6, .955), (2.3, 1.050), (2.9, 1.118), (3.25, 1.132), (3.6, 1.105), (4.0, 1.02), (4.35, .915), (4.5, .86))
    cw = curve((1.0, .035), (1.6, .085), (2.3, .150), (2.9, .205), (3.3, .222), (3.7, .200), (4.1, .140), (4.4, .065), (4.5, .02))
    hood = tube(lambda x: 0 * x + .60, ch, cw, lambda x: cw(x) * .96, lambda x: 0 * x + .01)

    def extra(d, x, y, z):
        d = np.maximum(body(x, y, z), np.maximum(b.xR - x, x - b.xF))
        q = np.maximum(hood(x, y, z), np.maximum(1.02 - x, x - 4.48))
        d = union(d, q, k=.05)
        # a long blister over each wheel, let into the shoulder
        for ax in (0, 4.6):
            u = ((x - ax) / .62) ** 2 + ((z - .30) / .10) ** 2
            d = d - .016 * np.exp(-1.6 * u) * step(.75, .90, y)
        return d
    b.solid = b.lower = lambda x, y, z: extra(None, x, y, abs(z))
    front = lambda x, y, z: (y > .93)
    b.window([(2.98, 0), (3.02, .135), (3.16, .180), (3.55, .185), (3.92, .125), (4.17, .055), (4.20, 0), (4.17, -.055), (3.92, -.125), (3.55, -.185), (3.16, -.180), (3.02, -.135)], "top", .035, when=front)
    # louvres each side of the fin, over the engine bay
    for i in range(7):
        x = -1.62 + i * .115
        b.zone("well", [(x, .10), (x + .035, .10), (x + .035, .245), (x, .245)], "top", .014, .006, when=lambda x, y, z: y > .8)
    # a flush air inlet in the shoulder: narrow at the front, opening out to its mouth
    b.zone("black", [(2.24, .728), (2.24, .822), (2.36, .812), (2.48, .790), (2.60, .779), (2.60, .771), (2.48, .760), (2.36, .738)], "side", .006, .016, when=SIDE)
    # exhaust slots, two and two, low behind the engine
    for i in range(4):
        x = -.05 + i * .165
        b.zone("well", [(x, .785), (x + .115, .785), (x + .100, .822), (x - .015, .822)], "side", .012, .012, when=SIDE)
    b.zone("black", [(-.92, .13), (4.02, .13), (4.02, .168), (-.92, .168)], "side", .015, .001, when=SIDE)
    # panel joints: rings where the shell comes apart, the wheel covers, the canopy's own edge
    ring = lambda x: (b.seam([(x, .15), (x, .80)]), b.seam([(x, 0), (x, .36)], "top"))
    for x in (-.95, 1.52, 2.66, 5.35):
        ring(x)
    b.seam([(-1.95, .22), (-1.95, .74)]); b.seam([(-1.95, .06), (-1.95, .28)], "top")
    b.seam([(1.52, .33), (2.66, .33)], "top"); b.seam([(-.95, .33), (1.52, .33)], "top")
    for ax in (0, 4.6):
        b.seam([(ax - .48, .13), (ax - .48, .60), (ax - .40, .655), (ax + .40, .655), (ax + .48, .60), (ax + .48, .13)])
        studs(b, [(ax - .445, .20), (ax - .445, .40), (ax - .40, .60), (ax, .625), (ax + .40, .60), (ax + .445, .40), (ax + .445, .20)])
    studs(b, [(x, y) for x in (1.49, 2.69, 5.38) for y in (.24, .74)])
    b.seam([(2.62, .02), (2.72, .165), (3.0, .222), (3.6, .222), (4.0, .160), (4.30, .055), (4.33, .0)], "top")
    fin = [(-2.50, .55), (-2.52, 1.17), (-2.44, 1.225), (-2.02, 1.20), (-1.50, 1.05), (-1.0, .915), (-.55, .85), (-.55, .55)]
    b.part("accent", blade(fin, .026), (-2.56, -.5, .52, 1.25, 0, .04), 420, .0085)
    # the two parachute tubes and the push bar socket between them
    pipe = lambda y, z: np.sqrt((y - .49) ** 2 + (z - .105) ** 2)
    b.part("satin", lambda x, y, z: np.maximum(abs(pipe(y, z) - .073) - .008, np.maximum(-2.82 - x, x + 2.42)), (-2.84, -2.40, .39, .59, .01, .20), 260, .008)
    b.part("well", lambda x, y, z: np.maximum(pipe(y, z) - .068, np.maximum(-2.72 - x, x + 2.5)), (-2.74, -2.48, .41, .57, .02, .19), 60, .010)
    b.part("satin", lambda x, y, z: box(x, y, z, (-2.60, .345, 0), (.10, .024, .045), .008), (-2.72, -2.48, .30, .39, 0, .06), 60, .008)
    # livery sheets
    b.decal("sp0", .60, 1.40, .50, .745, nu=8, nv=5); b.decal("sp1", .65, 1.35, .24, .455, nu=8, nv=5)
    b.decal("numB", 1.66, 2.30, .325, .725, nu=6, nv=6); b.decal("cls", 1.73, 2.23, .175, .315, nu=6, nv=3)
    b.decal("sp2", 2.80, 3.60, .50, .745, nu=8, nv=5); b.decal("sp3", 2.85, 3.55, .24, .455, nu=8, nv=5)
    b.decal("tech", 3.76, 3.92, .28, .44, nu=2, nv=2); b.decal("club", 3.72, 4.08, .50, .67, nu=4, nv=3)
    b.decal("sp4", -1.80, -1.12, .43, .64, nu=8, nv=4)
    b.meta = dict(wheels=[(0, .343), (4.6, .33)])
    return b


def linerc():
    return liner("c")


def linern():
    return liner("n")


def tank():
    """The lakester: a war-surplus drop tank, its two halves flanged together along the middle, a hole cut in it for the driver."""
    b = Body("tank")
    b.xR, b.xF, b.cabin, b.arch, b.bead = -1.80, 3.95, False, [], 0
    b.lim = (-1.86, 4.0, .10, 1.42, 0, .46)
    b.cell, b.tris = .0125, 6200
    r = curve((-1.80, .012), (-1.77, .045), (-1.6, .108), (-1.0, .238), (-.3, .345), (.4, .408), (1.2, .436), (2.0, .440), (2.7, .418), (3.2, .366), (3.55, .290), (3.78, .200), (3.90, .115), (3.94, .052), (3.95, .012))
    b.top, b.bot, b.wide = (lambda x: .56 + .94 * r(x)), (lambda x: .56 - .94 * r(x)), (lambda x: .86 * r(x))
    b.belt = lambda x: b.top(x) - .02
    round_ = slope(lambda x, y, z: np.sqrt(((y - .56) / .94) ** 2 + (z / .86) ** 2) * .9 - r(x) * .9)
    fh = curve((-.10, .90), (.05, .955), (.30, 1.10), (.52, 1.235), (.66, 1.285), (.80, 1.29))
    fw = curve((-.10, .02), (.05, .045), (.30, .105), (.52, .150), (.70, .172), (.80, .172))
    rest = tube(lambda x: 0 * x + .60, fh, fw, lambda x: fw(x) * .95, lambda x: 0 * x + .01)

    def extra(d, x, y, z):
        d = np.maximum(round_(x, y, z), np.maximum(b.xR - x, x - b.xF))
        d = union(d, rint(rest(x, y, z), np.maximum(x - .76, -.08 - x), .02), k=.045)
        hole = rint(rint(abs(x - 1.24) - .49, abs(z) - .262 + .10 * np.clip((x - 1.3) / .5, 0, 1) ** 2, .17), .34 - y, .03)
        d = cut(d, hole, k=.010)
        return d
    b.solid = b.lower = lambda x, y, z: extra(None, x, y, abs(z))
    b.zone("alu", [(3.08, -9), (9, -9), (9, 9), (3.08, 9)], "side", 0, 0, when=None)
    b.zone("alu", [(3.08, -9), (9, -9), (9, 9), (3.08, 9)], "top", 0, 0, when=None)
    b.zone("alu", [(-9, -9), (9, -9), (9, 9), (-9, 9)], "front", 0, 0, when=lambda x, y, z: x > 3.4)
    b.zone("well", [(.74, .26), (1.74, .26), (1.74, -.26), (.74, -.26)], "top", 0, 0, when=lambda x, y, z: (y < .80) & (y > .30) & (x > .74) & (x < 1.74))
    for i in range(5):                                                                 # louvres low on the tail, both sides
        x = -1.02 + i * .07
        b.zone("well", [(x, .60), (x + .022, .60), (x + .022, .70), (x, .70)], "side", .008, .004, when=SIDE)
    # the flange and its bolts, hoops, the nose cap's joint
    b.seam([(-1.72, .560), (3.06, .560)], w=.018, key="paint", off=.007); b.seam([(-1.72, .5495), (3.06, .5495)], w=.004, off=.003); b.seam([(-1.72, .5705), (3.06, .5705)], w=.004, off=.003)
    for x, k in ((-.66, "seam"), (.34, "seam"), (2.12, "seam"), (3.08, "seam")):
        t, q = b.top(x) - .56, b.wide(x)
        b.seam([(x, .56 - t * .72), (x, .56 + t * .72)], key=k); b.seam([(x, 0), (x, q * .74)], "top", key=k)
    studs(b, [(x, y) for x in (.31, 2.15, 3.05) for y in (.36, .47, .66, .78)], r=.0075)
    # straps over the tank, with their buckles
    for x in (2.36, 2.84):
        t, q = b.top(x) - .56, b.wide(x)
        b.seam([(x, .56 - t * .72), (x, .56 + t * .72)], w=.022, key="satin", off=.003); b.seam([(x, 0), (x, q * .74)], "top", w=.022, key="satin", off=.003)
    b.part("chrome", lambda x, y, z: np.maximum(np.sqrt((x - 1.98) ** 2 + z ** 2) - .062, abs(y - .980) - .014), (1.90, 2.06, .95, 1.0, 0, .08), 120, .006)
    b.part("accent", blade([(-1.70, .52), (-1.72, .95), (-1.64, .995), (-1.40, .965), (-1.02, .80), (-.80, .70), (-.80, .52)], .017, .07), (-1.75, -.78, .50, 1.02, 0, .028), 320, .007)
    # a padded roll round the cockpit, lying on the tank, and the pad behind the helmet
    skin = lambda x, z: .56 + .94 * np.sqrt(np.maximum(r(x) ** 2 - (z / .86) ** 2, .0004))
    b.part("black", lambda x, y, z: np.sqrt(rint(abs(x - 1.24) - .495, abs(z) - .267 + .10 * np.clip((x - 1.3) / .5, 0, 1) ** 2, .17) ** 2 + ((y - skin(x, z) + .004) * .85) ** 2) - .019, (.70, 1.78, .78, 1.02, 0, .31), 560, .0085)
    b.part("black", lambda x, y, z: box(x, y, z, (.765, 1.145, 0), (.022, .088, .108), .02), (.73, .80, 1.04, 1.25, 0, .12), 90, .009)
    # the little screen, wrapped round the front of the cockpit

    def screen(X, Y, Z):
        q = slope(lambda a, c, e: np.sqrt((a - 1.32) ** 2 + (e / .56) ** 2) - (.455 - .60 * np.clip(c - .93, 0, .3)))(X, Y, Z)
        return np.maximum(np.maximum(abs(q) - .004, np.maximum(1.42 - X, .90 - Y)), Y - 1.13 + .34 * np.clip(1.75 - X, 0, 1) ** 2)
    b.part("pane", screen, (1.38, 1.80, .88, 1.15, 0, .28), 200, .0065)
    b.decal("numB", 1.50, 2.00, .505, .820, nu=6, nv=8); b.decal("cls", 1.55, 1.95, .365, .485, nu=6, nv=4)
    b.decal("sp0", -.02, .30, .62, .72, nu=5, nv=3); b.decal("sp0b", .42, .72, .62, .72, nu=5, nv=3); b.decal("sp1", 2.42, 2.76, .60, .71, nu=5, nv=3)
    b.decal("rail", .42, 1.42, .385, .487, nu=8, nv=4); b.decal("tech", .10, .22, .40, .52, nu=2, nv=3); b.decal("sp2", -.58, -.14, .40, .53, nu=6, nv=3)
    b.meta = dict(wheels=[(0, .355), (2.9, .33)])
    return b


def deuce():
    """A '32 roadster on the salt: the body on its own frame rails, the shell out front, nothing in between but engine."""
    b = Body("deuce")
    b.xR, b.xF, b.cabin, b.arch, b.bead = -1.30, 1.30, False, [], 0
    b.lim = (-1.36, 1.36, .44, 1.14, 0, .72)
    b.cell, b.tris = .0105, 6000
    b.top = curve((-1.30, .90), (-1.1, .975), (-.75, 1.015), (-.35, 1.030), (.80, 1.035), (1.0, 1.055), (1.30, 1.060))
    b.belt = flow((-1.30, .80), (-1.1, .895), (-.75, .950), (-.35, .972), (.80, .985), (1.30, .965))
    b.bot = curve((-1.30, .60), (-1.15, .53), (-.9, .505), (1.30, .505))
    b.wide = flow((-1.30, .50), (-.95, .605), (-.45, .645), (.2, .648), (.75, .618), (1.30, .505), soft=.03)
    b.sec = flow((0, .035), (.12, .016), (.35, .002), (.55, .0), (.75, .006), (.9, .020), (1, .05), soft=.02)
    b.nose = lambda y: 0 * y
    b.tail = flow((.50, .10), (.60, .02), (.70, .0), (.80, .035), (.90, .13), (1.0, .28), soft=.02)
    b.bow, b.rc, b.rs, b.flare, b.crown = (.0, .10), .10, .075, 0, .03

    def extra(d, x, y, z):
        d = union(d, rint(rint(abs(x - 1.10) - .20, abs(z) - .47, .04), y - 1.075 + .20 * (z / .5) ** 2, .05), k=.05)                 # the cowl's own arch
        hole = rint(rint(abs(x - .27) - .53, abs(z) - .52 + .05 * np.clip(-x, 0, 1), .13), .56 - y, .03)
        return cut(d, hole, k=.030)
    b.extra = extra
    b.zone("well", [(-.28, .56), (.82, .56), (.82, -.56), (-.28, -.56)], "top", 0, 0, when=lambda x, y, z: (y < .75) & (y > .53) & (x > -.28) & (x < .82))
    # the padded roll round the cockpit
    b.part("black", lambda x, y, z: np.sqrt(rint(abs(x - .27) - .535, abs(z) - .525 + .05 * np.clip(-x, 0, 1), .14) ** 2 + ((y - 1.012 + .16 * np.maximum(z - .30, 0) ** 1.0 * .9) * .9) ** 2) - .024, (-.32, .86, .93, 1.06, 0, .60), 620, .009)
    # belt line, doors, deck lid, cowl vent
    b.seam([(-1.12, .845), (-.75, .895), (1.24, .905)], w=.026, key="paint", off=.008)
    b.seam([(-1.12, .828), (-.75, .878), (1.24, .888)], w=.0045, key="accent", off=.004)
    b.seam([(.84, .985), (.84, .56), (.80, .525), (.10, .525), (.06, .56), (.06, .985)]); b.seam([(1.02, .53), (1.02, .96)])
    b.seam([(-.42, .0), (-.42, .40), (-.46, .43), (-1.08, .36), (-1.14, .30), (-1.155, 0)], "top"); b.seam([(1.14, 0), (1.14, .16), (1.24, .16), (1.24, 0)], "top")
    for y in (.60, .82):
        b.part("chrome", lambda x, Y, z, y=y: capsule(x, Y, z, (.845, y - .022, float(b.zside(np.float64(.845), np.float64(y))) + .006), (.845, y + .022, float(b.zside(np.float64(.845), np.float64(y))) + .006), .009), (.83, .86, y - .04, y + .04, .55, .68), 60, .005)
    b.handle(.18, .845, "chrome", .05)
    # louvres in the deck lid
    for i in range(6):
        x = -.56 - i * .085
        b.zone("well", [(x, .10), (x + .024, .10), (x + .024, .26), (x, .26)], "top", .010, .005, when=lambda x, y, z: y > .85)

    # the frame: deep in the middle, a swept horn at the front
    rt = curve((-1.42, .50), (-1.1, .545), (-.5, .50), (1.3, .505), (2.0, .520), (2.55, .545), (2.85, .525), (3.02, .455))
    rh = curve((-1.42, .05), (-1.1, .085), (-.5, .125), (.6, .165), (1.5, .150), (2.2, .115), (2.7, .085), (3.02, .035))
    rz = flow((-1.42, .40), (-.4, .43), (.8, .43), (2.0, .375), (3.02, .315))

    def rail(x, y, z):
        return rint(rint(slope(lambda a, c, e: abs(c - rt(a) + rh(a) / 2) - rh(a) / 2)(x, y, z), abs(z - rz(x)) - .026, .014), np.maximum(-1.40 - x, x - 3.0), .02)
    b.part("paint", rail, (-1.44, 3.04, .30, .60, .26, .50), 620, .0085)
    # the grille shell: a peaked top, sides drawing in to the bottom, leaning back a touch
    gx = lambda y: 2.655 - .10 * (y - .5)
    W = curve((.44, .165), (.50, .205), (.62, .228), (.90, .262), (1.02, .270), (1.12, .262))
    T = lambda z: 1.178 - .30 * np.maximum(z - .02, 0) ** 2 - .020 * np.sqrt(z * z + .0004)

    def shell(x, y, z, g=.0):
        d = rint(slope(lambda a, c, e: e - W(c) + g)(x, y, z), np.maximum(slope(lambda a, c, e: c - T(e) + g)(x, y, z), .455 + g - y), .055)
        return d
    b.part("paint", lambda x, y, z: cut(rint(shell(x, y, z), abs(x - gx(y) + .075) - .080, .020), shell(x, y, z, .034), k=.010), (2.42, 2.72, .43, 1.20, 0, .30), 1000, .0085)
    b.part("chrome", lambda x, y, z: np.maximum(abs(shell(x, y, z, .036)) - .006, abs(x - gx(y) + .012) - .014), (2.58, 2.70, .46, 1.16, 0, .26), 460, .0065)
    b.part("black", lambda x, y, z: np.maximum(shell(x, y, z, .034), abs(x - gx(y) + .11) - .035), (2.46, 2.60, .46, 1.16, 0, .26), 60, .012)
    bars = []                                                                          # the game stands the bars up itself: too thin to skin
    for i in range(7):
        z, y0 = i * .034, .495
        while W(np.float64(y0)) - .042 < z:
            y0 += .01
        bars.append([round(z, 3), round(y0, 3), round(float(T(np.float64(z))) - .040, 3)])
    b.part("chrome", lambda x, y, z: np.maximum(np.sqrt((x - 2.52) ** 2 + z ** 2) - .034, abs(y - 1.182) - .014), (2.47, 2.57, 1.16, 1.21, 0, .05), 70, .006)
    b.decal("numB", .20, .72, .555, .870, nu=5, nv=5); b.decal("cls", -.62, -.16, .73, .872, nu=5, nv=3); b.decal("sp1", -.62, -.16, .56, .70, nu=5, nv=3)
    b.decal("sp0", .87, 1.22, .74, .848, nu=4, nv=3); b.decal("tech", .98, 1.09, .58, .69, nu=2, nv=2)
    b.meta = dict(wheels=[(0, .343), (2.75, .31)], bars=bars)
    return b


ALL = [linerc, linern, tank, deuce]

if __name__ == "__main__":
    build(ALL)
