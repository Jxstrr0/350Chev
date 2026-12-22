"""The working vehicles' bodies: the square pickup the mud trucks wear, the mud buggy's fibreglass and the pulling tractor.
x = 0 is the rear axle in all three. The pickup's y is its own (sill at .52): the game lifts it. The other two sit at their real height.
python3.11 tools/cars/work.py [square mudder tractor]"""
from carlib import *                     # noqa: F401,F403

SIDE = lambda x, y, z: z > .45


def square():
    """A seventies regular-cab short-box pickup: flat hood, upright egg-crate grille, a round lamp in a square chrome frame each side."""
    b = Body("square")
    b.xR, b.xF = -1.06, 3.80
    b.lim = (-1.24, 3.98, 0.40, 1.88, 0.0, 1.16)
    b.cell, b.tris = .0145, 7600
    b.arch = [(0, .42, .47), (2.985, .42, .47)]
    b.top = curve((-1.06, 1.150), (1.0, 1.160), (2.3, 1.190), (2.42, 1.205), (3.0, 1.200), (3.55, 1.180), (3.74, 1.160), (3.80, 1.135))
    b.belt = flow((-1.06, 1.135), (1.0, 1.145), (2.3, 1.155), (3.0, 1.155), (3.6, 1.135), (3.80, 1.115))
    b.bot = curve((-1.06, .60), (-.7, .55), (1.0, .52), (2.5, .52), (3.5, .56), (3.80, .62))
    b.wide = flow((-1.06, .965), (-.7, .985), (0, .995), (1.0, .995), (2.3, .995), (3.0, .99), (3.5, .975), (3.80, .950))
    b.sec = flow((0, .055), (.10, .022), (.25, .004), (.45, .0), (.60, .006), (.70, .014), (.80, .012), (.90, .018), (1, .045), soft=.02)
    b.nose = flow((.5, .06), (.62, .025), (.72, .0), (1.02, .0), (1.12, .015), (1.20, .045), soft=.015)
    b.tail = flow((.5, .06), (.62, .015), (.72, .0), (1.10, .0), (1.18, .01), soft=.015)
    b.bow, b.rc, b.rs, b.flare, b.crown = (.05, .015), .075, .05, .014, .018
    b.xroof, b.hroof = 1.6, 1.79
    b.gx = (.96, 2.52)
    b.roof = curve((.80, .95), (.965, 1.12), (1.00, 1.52), (1.05, 1.70), (1.15, 1.765), (1.4, 1.790), (1.75, 1.785), (1.88, 1.755), (1.96, 1.70), (2.36, 1.27), (2.46, 1.16), (2.6, 1.0))
    b.gb = curve((.9, .905), (1.4, .92), (2.0, .92), (2.5, .895))
    b.gt = curve((.9, .765), (1.4, .775), (1.9, .77), (2.5, .75))
    b.gbow, b.rg = (.10, .025), .06
    b.bulge = .45
    b.top_add = lambda x, z: .016 * step(.56, .46, z) * step(2.46, 2.70, x) * step(3.74, 3.55, x) - .014 * step(.20, .12, z) * step(2.5, 2.8, x) * step(3.74, 3.5, x)

    def extra(d, x, y, z):
        tub = np.maximum(np.sqrt(x ** 2 + (y - .42) ** 2) - .515, .62 - z)
        d = cut(d, np.maximum(box(x, y, z, (-.02, 1.10, 0), (.965, .36, .83), .03), -tub), k=.018)     # the bed, round its wheel tubs
        d = cut(d, box(x, y, z, (.968, 1.2, 0), (.012, .74, 1.2), .004), k=.006)                       # cab to bed gap
        return cut(d, box(x, y, z, (3.80, .93, 0), (.07, .125, .845), .02), k=.010)                    # the grille mouth
    b.extra = extra
    b.window([(2.235, 1.20), (1.905, 1.645), (1.835, 1.685), (1.235, 1.685), (1.185, 1.63), (1.165, 1.20)], r=.035, when=SIDE)
    b.window([(0, 1.255), (.795, 1.255), (.665, 1.70), (0, 1.72), (-.665, 1.70), (-.795, 1.255)], "front", .05, when=lambda x, y, z: (x > 1.7) & (y > 1.225))
    b.window([(-.63, 1.27), (.63, 1.27), (.60, 1.64), (-.60, 1.64)], "rear", .05, when=lambda x, y, z: (x < 1.3) & (x > .9) & (y > 1.2))
    front, rear = (lambda x, y, z: x > 3.4), (lambda x, y, z: x < -.8)
    b.zone("grille", [(-.86, .79), (.86, .79), (.86, 1.07), (-.86, 1.07)], "front", .02, .0, when=front)
    b.zone("amber", [(.655, .695), (.855, .695), (.855, .755), (.655, .755)], "front", .012, .006, when=front)
    b.zone("tail", [(.80, .79), (.935, .79), (.935, 1.07), (.80, 1.07)], "rear", .018, .0, when=rear)
    b.zone("black", [(-1.0, 0), (-1.0, .82), (.955, .82), (.955, -.82), (-1.0, -.82)], "top", .02, .0, when=lambda x, y, z: (y < 1.10) & (y > .7) & (z < .84))
    b.bars("chrome", 1, (.845, .895, .965, 1.015), 0, .60, back=.035, t=.006, deep=.014, tris=60)
    b.posts("chrome", 1, (.0, .10, .20, .30, .40, .50, .60), .80, 1.06, back=.032, t=.005, deep=.014, tris=30)
    b.bars("chrome", 1, (.930,), 0, .60, back=.022, t=.016, deep=.016, tris=60)
    b.round_lamp(.930, .735, .088, bezel="chrome", out=-.020, fine=2.4)
    # the chrome frame round the whole face
    b.part("chrome", lambda x, y, z: abs(rint(abs(y - .93) - .132, abs(z) - .853, .025)) + abs(x - b.xface(y, z) + .004) - .015, (3.68, 3.84, .77, 1.09, 0, .90), 420, .009)
    b.part("chrome", lambda x, y, z: np.maximum(abs(rint(abs(y - .93) - .108, abs(z - .735) - .102, .018)) - .007, abs(x - b.xface(y, z) + .014) - .014), (3.70, 3.82, .80, 1.06, .60, .87), 260, .007)
    b.bumper("chrome", 1, .555, .690, .085, wrap=.34, thick=.05, r=.03, side=.012); b.bumper("chrome", -1, .555, .685, .085, wrap=.20, thick=.07, r=.02, side=.0)
    # bright side spears, upper and lower, split round the wheel openings
    for y, h in ((.985, .010), (.665, .010)):
        for x0, x1 in ((-.98, -.54 if y < .8 else .955), (.54, .955), (.985, 2.44 if y < .8 else 3.70), (3.52, 3.70)):
            if y > .8 and x0 in (.54, 3.52):
                continue
            b.seam([(x0, y), (x1, y)], w=h, key="chrome", off=.005)
    b.seam([(2.335, .56), (2.335, 1.155)]); b.seam([(1.115, 1.15), (1.115, .60), (1.20, .545), (2.30, .545)])
    b.seam([(2.43, .0), (2.43, .885), (3.70, .855), (3.74, 0)], "top"); b.seam([(-.775, .72), (-.775, 1.12)], "rear"); b.seam([(-.77, .705), (.77, .705)], "rear")
    b.seam([(1.17, 1.728), (1.88, 1.728)], w=.012, key="chrome", off=.006)                                          # drip rail
    b.handle(1.27, 1.075, "chrome", .075); b.mirror(2.16, 1.32, "square", "chrome", .15)
    b.decal("door", 1.24, 2.16, .70, .965); b.decal("hood", 2.75, 3.55, 0, .33, "top")
    b.meta = dict(arch=[(round(a[0], 3), a[1], a[2]) for a in b.arch], cowl=2.42, roofF=1.90, roofR=1.05)
    return b


def mudder():
    """The mud buggy's fibreglass: a chopped old pickup cab with its windows out and a narrow nose dropping away over the engine."""
    b = Body("mudder")
    b.xR, b.xF = .30, 4.02
    b.lim = (.20, 4.12, 1.22, 2.42, 0.0, .86)
    b.cell, b.tris = .0125, 5200
    b.arch = []
    b.top = curve((.30, 1.80), (1.45, 1.80), (1.62, 1.815), (2.2, 1.775), (3.0, 1.68), (3.6, 1.575), (3.9, 1.49), (4.02, 1.42))
    b.belt = flow((.30, 1.78), (1.5, 1.775), (2.2, 1.70), (3.0, 1.60), (3.6, 1.505), (4.02, 1.41))
    b.bot = curve((.30, 1.33), (.5, 1.30), (1.45, 1.30), (1.60, 1.40), (2.6, 1.43), (3.3, 1.38), (4.02, 1.30))
    b.wide = flow((.30, .70), (.8, .735), (1.35, .725), (1.7, .655), (2.4, .60), (3.2, .585), (3.7, .56), (4.02, .52), soft=.02)
    b.sec = flow((0, .035), (.12, .010), (.3, .0), (.6, .004), (.8, .015), (1, .045), soft=.02)
    b.nose = flow((1.28, .10), (1.36, .03), (1.42, .0), (1.48, .03), (1.56, .12), soft=.015)
    b.tail = flow((1.2, .04), (1.4, .0), (1.7, .0), (1.8, .01), soft=.015)
    b.bow, b.rc, b.rs, b.flare, b.crown = (.10, .02), .12, .06, 0, .035
    b.xroof, b.hroof = .95, 2.30
    b.gx = (.28, 1.72)
    b.roof = curve((.1, 1.5), (.30, 1.78), (.335, 2.08), (.39, 2.23), (.50, 2.285), (.8, 2.305), (1.02, 2.295), (1.12, 2.255), (1.19, 2.19), (1.57, 1.86), (1.68, 1.76), (1.9, 1.55))
    b.gb = curve((.3, .665), (.8, .69), (1.3, .68), (1.7, .63))
    b.gt = curve((.3, .56), (.8, .585), (1.2, .575), (1.7, .55))
    b.gbow, b.rg = (.09, .03), .055
    b.top_add = lambda x, z: .022 * bump(z, .36, .10) * step(1.7, 2.0, x) * step(3.75, 3.3, x)

    def extra(d, x, y, z):
        inner = np.maximum(np.maximum(abs(x - 2.72) - .98, abs(z) - (b.wide(x) - .06)), y - (b.belt(x) - .07))
        d = cut(d, inner, k=.02)                                                                      # the nose is a shell over the engine
        d = cut(d, box(x, y, z, (2.18, 1.80, 0), (.39, .30, .235), .04), k=.012)                      # the hole the blower stands in
        return cut(d, box(x, y, z, (4.02, 1.42, 0), (.06, .045, .36), .02), k=.01)
    b.extra = extra
    hole = lambda pts, view, when: b.zone("", pts, view, .045, when=when)
    hole([(1.505, 1.825), (1.185, 2.165), (1.13, 2.205), (.60, 2.21), (.555, 2.17), (.535, 1.825)], "side", lambda x, y, z: (z > .3) & (y > 1.78))
    b.window([(-.50, 1.93), (.50, 1.93), (.47, 2.17), (-.47, 2.17)], "rear", .04, when=lambda x, y, z: (x < .6) & (y > 1.8))
    b.window([(0, 1.865), (.575, 1.865), (.485, 2.20), (0, 2.215), (-.485, 2.20), (-.575, 1.865)], "front", .04, when=lambda x, y, z: (x > .95) & (x < 1.75) & (y > 1.845))
    b.lamp([(.385, 1.435), (.49, 1.435), (.485, 1.505), (.385, 1.515)], when=lambda x, y, z: x > 3.6, r=.015, deep=.02)
    b.seam([(1.47, 1.79), (1.47, 1.42), (1.42, 1.34), (.60, 1.34), (.55, 1.40), (.55, 1.79)]); b.seam([(1.64, 1.42), (1.64, 1.77)]); b.seam([(1.64, 0), (1.64, .64)], "top")
    b.handle(.66, 1.70, "satin", .06)
    # quarter-turn fasteners down the nose, and the belt mould under the door
    for x in (1.85, 2.45, 3.05, 3.60):
        z = float(b.zside(np.float64(x), np.float64(1.50)))
        b.part("satin", lambda X, Y, Z, x=x, z=z: K._slab(np.sqrt((X - x) ** 2 + (Y - 1.50) ** 2) - .017, Z, z - .01, z + .006, .003), (x - .03, x + .03, 1.47, 1.53, z - .02, z + .02), 60, .004)
    b.decal("door", .60, 1.42, 1.44, 1.69); b.decal("hood", 2.75, 3.55, 0, .30, "top")
    b.meta = dict(arch=[], cowl=1.62, roofF=1.14, roofR=.45)
    return b


def tractor():
    """A big row-crop puller: a long square-shouldered hood on side panels, a rounded cab that is mostly glass, shell fenders."""
    b = Body("tractor")
    b.xR, b.xF = .62, 3.40
    b.lim = (-.98, 3.50, .88, 3.12, 0.0, .86)
    b.cell, b.tris = .0165, 6800
    b.arch, b.cabin = [], False
    b.top = curve((.62, 1.93), (1.6, 1.925), (2.6, 1.895), (3.1, 1.86), (3.30, 1.82), (3.40, 1.76))
    b.belt = flow((.62, 1.86), (1.6, 1.855), (2.6, 1.825), (3.1, 1.79), (3.40, 1.73))
    b.bot = curve((.62, 1.02), (1.9, 1.02), (2.1, 1.00), (3.40, .98))
    b.wide = flow((.62, .455), (1.4, .455), (2.6, .445), (3.40, .425))
    b.sec = flow((0, .02), (.1, .0), (.6, .0), (.8, .004), (.92, .018), (1, .045), soft=.015)
    b.nose = flow((.95, .06), (1.05, .035), (1.4, .0), (1.65, .01), (1.75, .03), (1.85, .08), soft=.02)
    b.tail = lambda y: 0 * y
    b.bow, b.rc, b.rs, b.flare, b.crown = (.045, .0), .06, .055, 0, .030

    def cab(x, y, z):
        """The cab: straight up to the belt, then leaning in, the screen bowed."""
        t = np.clip((y - 1.50) / 1.40, 0, 1)
        side = slope(lambda a, c, d: d - (.735 - .055 * np.clip((c - 1.9) / 1.0, 0, 1)))(x, y, z)
        fr = slope(lambda a, c, d: a - (.80 - .07 * np.clip((c - 1.5) / 1.4, 0, 1) - .10 * np.clip(d / .72, 0, 1.2) ** 2.4))(x, y, z)
        re = slope(lambda a, c, d: (-.62 + .05 * np.clip((c - 1.5) / 1.4, 0, 1) + .05 * np.clip(d / .72, 0, 1.2) ** 2.4) - a)(x, y, z)
        return rint(rint(side, np.maximum(fr, re), .09), np.maximum(y - 2.93, 1.42 - y) + 0 * t, .03)

    def extra(d, x, y, z):
        d = union(d, cab(x, y, z), k=.012)
        d = cut(d, box(x, y, z, (3.40, 1.36, 0), (.05, .27, .335), .03), k=.012)                      # grille
        # three louvred side screens let into the panels
        d = cut(d, box(x, y, z, (2.62, 1.40, .46), (.50, .23, .030), .02), k=.008)
        return d
    b.extra = extra
    up = lambda x, y, z: (y > 1.55)
    b.window([(.60, 1.66), (.585, 2.82), (-.15, 2.82), (-.15, 1.66)], r=.06, when=lambda x, y, z: up(x, y, z) & (z > .5))
    b.window([(-.235, 1.95), (-.235, 2.82), (-.49, 2.82), (-.51, 1.95)], r=.05, when=lambda x, y, z: up(x, y, z) & (z > .5))
    b.window([(-.60, 1.985), (.60, 1.985), (.575, 2.82), (-.575, 2.82)], "front", .07, when=lambda x, y, z: up(x, y, z) & (x > .4) & (x < 1.0))
    b.window([(-.56, 1.80), (.56, 1.80), (.55, 2.80), (-.55, 2.80)], "rear", .07, when=lambda x, y, z: up(x, y, z) & (x < -.3))
    b.zone("grille", [(2.13, 1.18), (3.11, 1.18), (3.11, 1.62), (2.13, 1.62)], "side", .02, .0, when=lambda x, y, z: z > .40)
    b.zone("grille", [(-.33, 1.10), (.33, 1.10), (.33, 1.62), (-.33, 1.62)], "front", .03, .0, when=lambda x, y, z: x > 3.2)
    b.zone("black", [(-1, 0), (-1, 1.60), (1, 1.60), (1, 0)], "side", 0, .0, when=lambda x, y, z: (x < .85) & (z > .47))
    b.lamp([(.08, 1.685), (.335, 1.68), (.325, 1.752), (.08, 1.765)], when=lambda x, y, z: x > 3.2, r=.012, deep=.02)
    b.bars("satin", 1, tuple(1.13 + .052 * i for i in range(10)), 0, .33, back=.030, t=.007, deep=.012, tris=40)
    b.posts("chrome", 1, (.0,), 1.10, 1.62, back=.018, t=.014, deep=.014, tris=40)
    for i in range(8):                                                                                # louvres in the side screens
        y = 1.205 + i * .056
        b.part("satin", lambda x, Y, z, y=y: np.maximum(abs((Y - y) + (z - .436) * .8) - .006, np.maximum(abs(z - .436) - .017, abs(x - 2.62) - .485)), (2.10, 3.14, y - .03, y + .03, .40, .47), 40, .0065)
    b.part("satin", lambda x, y, z: box(x, y, z, (2.62, 1.40, .440), (.012, .23, .014), .004), (2.59, 2.65, 1.15, 1.65, .41, .47), 40, .006)
    # the roof: a white lid with a drip edge
    b.part("white", lambda x, y, z: rint(rint(abs(x - .08) - .86 + .05 * (abs(z) / .8) ** 2, abs(z) - .80, .14), abs(y - 3.005 - .035 * (1 - (abs(z) / .8) ** 2) * step(-.9, -.4, x) * step(1.0, .6, x)) - .078, .05), (-.84, 1.0, 2.88, 3.16, 0, .86), 700, .014)
    # shell fenders: a rolled skin over each tyre, its outer edge turned down
    def fender(x, y, z):
        r, a = np.sqrt(x ** 2 + (y - .98) ** 2), np.arctan2(y - .98, x)
        sh = np.maximum(abs(r - 1.115 + .10 * step(1.52, 1.62, z) ** 2) - .013, np.maximum(.70 - z, z - 1.60))
        wall = np.maximum(np.maximum(abs(z - .725) - .012, r - 1.12), np.maximum(.72 - r, 1.30 - y))                                          # inner side, down to the cab step
        ends = np.maximum((.30 - a), (a - 2.72)) * .9
        return np.maximum(union(sh, wall, k=.05), ends)
    b.part("paint", fender, (-1.16, 1.16, 1.20, 2.12, .66, 1.63), 1700, .0125, 38)
    b.seam([(1.52, 1.05), (1.52, 1.86)]); b.seam([(3.16, 1.02), (3.16, 1.80)]); b.seam([(1.52, 1.075), (3.16, 1.075)])
    b.seam([(.98, 1.745), (3.20, 1.70)], w=.030, key="white", off=.003)
    b.decal("door", 1.02, 2.02, 1.32, 1.64); b.decal("hood", 2.20, 3.10, 0, .30, "top")
    b.meta = dict(arch=[], cowl=.72, roofF=.70, roofR=-.55)
    return b


ALL = [square, mudder, tractor]

if __name__ == "__main__":
    build(ALL)
