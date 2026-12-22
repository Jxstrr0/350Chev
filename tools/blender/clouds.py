"""The clouds over every outdoor venue: a fair-weather prairie sky (flat-bottomed cumulus with a little high cirrus), marched once
here so the game only reads a picture. Our own work: the clouds are noise shaped in this script, no photographs.

Writes tex/sk-cumulus.jpg (4096 x 1024, Full / Ultra) and tex/sk-cumulus-lite.jpg (2048 x 512), two halves stacked, all square roots:
  top half      red = sunlight on the cloud with the day sun, green = light from the sky (dark at the flat bases), blue = coverage
  bottom half   red = sunlight on the cloud with the low race-night sun (lit from the side and below), green, blue unused
Columns run once round the horizon (the same mapping as tex/hz-prairie.jpg). Rows run from straight up (top) to the horizon
(bottom), spaced by the square root of the elevation, so most of the picture is spent on the low sky the cameras look at.
stripSkyMat in src/vis/strip.js colours it for day, dusk and night.

Run from the repo root:   python3.11 tools/blender/clouds.py [--preview DIR] [--small]
Needs:  python3.11 -m pip install pillow numpy numba      (about two minutes on four cores)
"""
import sys, os, math
import numpy as np
from numba import njit, prange
from PIL import Image

PREVIEW = sys.argv[sys.argv.index("--preview") + 1] if "--preview" in sys.argv else None
SMALL = "--small" in sys.argv
W, H = (2048, 256) if SMALL else (4096, 512)
r = np.random.default_rng(306)
unit = lambda v: np.array(v, float) / np.linalg.norm(v)
DAY = unit((-0.55, 0.36, 0.75))        # STRIP_SUN_DAY and STRIP_SUN_DUSK in src/vis/strip.js (y up)
DUSK = unit((0.86, 0.03, -0.5))
BASE, TOP = 1300.0, 3300.0             # metres: the flat bottoms, and as tall as a cloud can get


def perlin3(n, cells):
    """tiling gradient noise, n^3, about -1..1"""
    g = r.normal(size=(cells, cells, cells, 3)); g /= np.linalg.norm(g, axis=3, keepdims=True)
    t = np.arange(n) / n * cells; i = t.astype(int); f = t - i; s = f * f * f * (f * (f * 6 - 15) + 10)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                G = g[np.ix_((i + dx) % cells, (i + dy) % cells, (i + dz) % cells)]
                d = G[..., 0] * (f - dx)[:, None, None] + G[..., 1] * (f - dy)[None, :, None] + G[..., 2] * (f - dz)[None, None, :]
                w = (s if dx else 1 - s)[:, None, None] * (s if dy else 1 - s)[None, :, None] * (s if dz else 1 - s)[None, None, :]
                out = out + d * w
    return out * 1.5


@njit(parallel=True, cache=True)
def worley(n, cells, pts):
    out = np.empty((n, n, n), np.float32)
    for a in prange(n):
        for b in range(n):
            for c in range(n):
                x, y, z = a / n * cells, b / n * cells, c / n * cells
                ix, iy, iz = int(x), int(y), int(z); best = 9.0
                for i in range(-1, 2):
                    for j in range(-1, 2):
                        for k in range(-1, 2):
                            p = pts[(ix + i) % cells, (iy + j) % cells, (iz + k) % cells]
                            d = (ix + i + p[0] - x) ** 2 + (iy + j + p[1] - y) ** 2 + (iz + k + p[2] - z) ** 2
                            if d < best: best = d
                out[a, b, c] = 1.0 - min(1.0, math.sqrt(best))
    return out


def w3(n, c): return worley(n, c, r.uniform(size=(c, c, c, 3)))


N = 128
billow = 0.55 * w3(N, 5) + 0.28 * w3(N, 11) + 0.17 * w3(N, 23)                       # cauliflower
shape = np.clip(0.62 * billow + 0.38 * (0.5 + 0.5 * (0.65 * perlin3(N, 4) + 0.35 * perlin3(N, 9))), 0, 1).astype(np.float32)
detail = (0.6 * w3(64, 6) + 0.4 * w3(64, 13)).astype(np.float32)
# where clouds stand: soft round patches at two sizes on a 34 km square that repeats
M = 512
def patches(cells, lo, hi, keep):
    out = np.zeros((M, M)); xs = np.arange(M) / M * cells
    for i in range(cells):
        for j in range(cells):
            if r.uniform() > keep: continue
            cx, cy, rad = i + r.uniform(), j + r.uniform(), r.uniform(lo, hi)
            dx = np.abs(xs - cx); dx = np.minimum(dx, cells - dx); dy = np.abs(xs - cy); dy = np.minimum(dy, cells - dy)
            st = r.uniform(0.75, 1.35)
            out = np.maximum(out, np.sqrt(np.clip(1 - ((dx[:, None] / st) ** 2 + (dy[None, :] * st) ** 2) / rad ** 2, 0, 1)) * r.uniform(0.5, 1))
    return out
cover = np.maximum(patches(9, 0.25, 0.5, 0.36), 0.62 * patches(23, 0.2, 0.55, 0.34))
gx = np.minimum(np.arange(M), M - np.arange(M)) / M * 34000                             # open sky straight overhead, so the cars mirror blue
cover = (cover * np.clip((np.hypot(gx[:, None], gx[None]) - 2600) / 2600, 0, 1)).astype(np.float32)


@njit(cache=True)
def tri(v, x, y, z):
    n = v.shape[0]
    x -= math.floor(x); y -= math.floor(y); z -= math.floor(z)
    x *= n; y *= n; z *= n
    i, j, k = int(x), int(y), int(z); a, b, c = x - i, y - j, z - k
    i %= n; j %= n; k %= n; I, J, K = (i + 1) % n, (j + 1) % n, (k + 1) % n
    return ((v[i, j, k] * (1 - a) + v[I, j, k] * a) * (1 - b) + (v[i, J, k] * (1 - a) + v[I, J, k] * a) * b) * (1 - c) + \
           ((v[i, j, K] * (1 - a) + v[I, j, K] * a) * (1 - b) + (v[i, J, K] * (1 - a) + v[I, J, K] * a) * b) * c


@njit(cache=True)
def bil(m, x, y):
    n = m.shape[0]; x = (x - math.floor(x)) * n; y = (y - math.floor(y)) * n
    i, j = int(x), int(y); a, b = x - i, y - j; i %= n; j %= n; I, J = (i + 1) % n, (j + 1) % n
    return (m[i, j] * (1 - a) + m[I, j] * a) * (1 - b) + (m[i, J] * (1 - a) + m[I, J] * a) * b


@njit(cache=True)
def dens(x, y, z, cover, shape, detail, fine):
    if y < BASE or y > TOP: return 0.0
    c = bil(cover, x / 34000.0, z / 34000.0)
    if c <= 0.05: return 0.0
    h = (y - BASE) / (TOP - BASE)
    top = 0.10 + 0.85 * c ** 1.6                                     # a wide patch grows tall, a small one stays a puff
    if h > top: return 0.0
    prof = min(1.0, h / 0.03) * (1.0 - (h / top) ** 3.0)          # flat bottom, rounded top
    s = tri(shape, x / 3900.0, y / 3400.0, z / 3900.0)
    d = (s - 0.42) * 1.7 + 0.30 - (1.0 - min(1.0, 0.22 + c * 1.1) * prof) * 0.80
    if d <= 0: return 0.0
    if fine:
        e = tri(detail, x / 1100.0, y / 1100.0, z / 1100.0)
        d -= 0.34 * (1.0 - e) * (1.0 - min(1.0, d * 3.0))
        if d <= 0: return 0.0
    return min(1.0, d * 5.5)


@njit(cache=True)
def hg(c, g): return (1 - g * g) / (1 + g * g - 2 * g * c) ** 1.5 * 0.0796


SIG = 0.016


@njit(cache=True)
def sun(x, y, z, L, cosv, cover, shape, detail):
    tau = 0.0; s = 45.0; t = 0.0
    for i in range(7):
        t += s * 0.5; tau += dens(x + L[0] * t, y + L[1] * t, z + L[2] * t, cover, shape, detail, i < 3) * s * SIG; t += s * 0.5; s *= 1.6
    out = 0.0; a = 1.0; b = 1.0; g = 0.62                          # three octaves of softer, deeper light stand in for the many bounces inside a cloud
    for i in range(4):
        out += a * math.exp(-tau * b) * (0.72 * hg(cosv, g) + 0.28 * hg(cosv, -0.25 * g)); a *= 0.95; b *= 0.26; g *= 0.35
    return out


@njit(parallel=True, cache=True)
def march(W, H, cover, shape, detail, day, dusk, jit):
    out = np.zeros((H, W, 4), np.float32)
    for row in prange(H):
        v = 1.0 - (row + 0.5) / H; el = v * v * math.pi / 2
        se, ce = math.sin(el), math.cos(el)
        for col in range(W):
            a = ((col + 0.5) / W - 0.5) * 2 * math.pi
            dx, dy, dz = ce * math.sin(a), se, -ce * math.cos(a)
            t0, t1 = BASE / max(se, 1e-3), TOP / max(se, 1e-3)
            if t0 > 60000: continue
            t1 = min(t1, t0 + 26000.0, 75000.0)
            n = int(min(260, max(70, (t1 - t0) / 55))); st = (t1 - t0) / n
            cd = dx * day[0] + dy * day[1] + dz * day[2]; ck = dx * dusk[0] + dy * dusk[1] + dz * dusk[2]
            T = 1.0; A = 0.0; B = 0.0; C = 0.0; D = 0.0; t = t0 + st * jit[row % 64, col % 64]
            for i in range(n):
                x, y, z = dx * t, dy * t, dz * t
                d = dens(x, y, z, cover, shape, detail, True)
                if d > 0:
                    k = 1 - math.exp(-d * SIG * st); hh = (y - BASE) / (TOP - BASE)
                    powd = 1.0 - 0.55 * math.exp(-d * 6.0)
                    up = dens(x, y + 160, z, cover, shape, detail, False) + dens(x, y + 420, z, cover, shape, detail, False)
                    A += T * k * powd * sun(x, y, z, day, cd, cover, shape, detail)
                    C += T * k * powd * sun(x, y, z, dusk, ck, cover, shape, detail)
                    B += T * k * (0.30 + 0.70 * min(1.0, hh * 2.4)) * (0.5 + 0.5 * math.exp(-up * 1.4))
                    D += T * k * math.exp(-t / 34000.0)             # far clouds sink into the haze
                    T *= 1 - k
                    if T < 0.01: break
                t += st
            m = 1 - T
            if m > 1e-3:
                out[row, col, 0] = A / m; out[row, col, 1] = B / m; out[row, col, 2] = C / m; out[row, col, 3] = D
    return out


a = march(W, H, cover, shape, detail, DAY, DUSK, r.uniform(size=(64, 64)))
# high cirrus: thin combed streaks at 9 km, behind everything
row = (np.arange(H) + 0.5) / H; el = (1 - row) ** 2 * math.pi / 2; az = ((np.arange(W) + 0.5) / W - 0.5) * 2 * math.pi
t = 9000 / np.maximum(np.sin(el), 0.03)[:, None]; X = np.cos(el)[:, None] * np.sin(az)[None] * t; Z = -np.cos(el)[:, None] * np.cos(az)[None] * t
c1 = perlin3(128, 5)[:, :, 7]; c2 = perlin3(128, 16)[:, :, 40]
def samp(m, x, y):
    n = m.shape[0]; x = (x % 1) * n; y = (y % 1) * n; i, j = x.astype(int) % n, y.astype(int) % n; f, g = x % 1, y % 1; I, J = (i + 1) % n, (j + 1) % n
    f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g)
    return (m[i, j] * (1 - f) + m[I, j] * f) * (1 - g) + (m[i, J] * (1 - f) + m[I, J] * f) * g
q, w = X * 0.8 + Z * 0.6, Z * 0.8 - X * 0.6
q = q + 2500 * samp(c1, X / 60000, Z / 60000)
ci = np.clip(samp(c1, X / 90000 + .3, Z / 90000) * 1.6 + 0.05, 0, 1) * np.clip(0.55 + 0.9 * samp(c2, q / 26000, w / 190000) + 0.35 * samp(c2, q / 13000 + .4, w / 120000), 0, 1)
ci *= 0.42 * np.clip(np.sin(el) / 0.16, 0, 1)[:, None] ** 1.5
al = a[..., 3]; tot = al + ci * (1 - al)
mixc = lambda ch, v: np.where(tot > 1e-3, (ch * al + v * ci * (1 - al)) / np.maximum(tot, 1e-3), v)
day, sky, dusk = mixc(a[..., 0], 0.20), mixc(a[..., 1], 0.95), mixc(a[..., 2], 0.16)
print("light day/dusk p50 p99:", np.percentile(a[..., 0][al > .3], (50, 99)), np.percentile(a[..., 2][al > .3], (50, 99)), "cover", float((al > .5).mean()))
sq = lambda v, top: (np.sqrt(np.clip(v / top, 0, 1)) * 255 + 0.5).astype(np.uint8)


def fill(ch):
    """spread each cloud's own light a little past its edge, so the empty sky next to it never darkens the rim"""
    from PIL import ImageFilter
    m = np.clip(tot * 4, 0, 1); f = lambda v: np.asarray(Image.fromarray((np.clip(v, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(H / 64)), float) / 255
    b = f(ch * m) / np.maximum(f(m), 1e-2); return np.where(f(m) > 0.02, ch * m + np.clip(b, 0, 1) * (1 - m), 0.5)


top = np.stack([fill(sq(day, 0.6) / 255.0), fill(sq(sky, 1.0) / 255.0), sq(tot, 1.0) / 255.0], 2)
bot = np.stack([fill(sq(dusk, 0.6) / 255.0)] * 2 + [np.zeros((H, W))], 2)
im = Image.fromarray((np.concatenate([top, bot]) * 255 + .5).astype(np.uint8))
out = "/tmp/sky" if SMALL else "tex"
im.save(out + "/sk-cumulus.jpg", quality=66, optimize=True, progressive=True, subsampling=0)
im.resize((W // 2, H)).save(out + "/sk-cumulus-lite.jpg", quality=66, optimize=True, progressive=True, subsampling=0)
if PREVIEW:
    def look(img, name):
        yy, xx = np.mgrid[0:360, 0:780]; f = 390 / math.tan(math.radians(32)); rows = []
        for h0 in (0, 90, 180, 270):
            x, y = (xx - 390) / f, (300 - yy) / f; n = np.sqrt(1 + x * x + y * y); e_ = np.arcsin(np.clip(y / n, 0, 1)); a_ = np.arctan2(x, 1) + math.radians(h0)
            v = np.clip((1 - np.sqrt(e_ / (math.pi / 2))) * H, 0, H - 1).astype(int); u = ((a_ / (2 * math.pi) + 0.5) % 1 * W).astype(int) % W
            rows.append(img[v, u])
        g = np.concatenate([np.concatenate(rows[:2], 1), np.concatenate(rows[2:], 1)]); Image.fromarray((np.clip(g, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).save(os.path.join(PREVIEW, name))
    e = np.sin(el)[:, None, None]; zen, hor = np.array([.075, .19, .48]), np.array([.52, .6, .7])
    bg = hor + (zen - hor) * e ** .5; c = day[..., None] * np.array([1, .94, .84]) * 4.6 + sky[..., None] * np.array([.33, .40, .52])
    p = bg * (1 - tot[..., None]) + np.clip(c, 0, 1.2) * tot[..., None]
    look(p, "sky-day.png")
    d = dusk[..., None] * np.array([1, .42, .18]) * 3 + sky[..., None] * np.array([.05, .05, .09])
    p = np.array([.12, .08, .16]) * (1 - tot[..., None]) + d * tot[..., None]
    look(p, "sky-dusk.png")
