"""The mountains round the hill climb: a full circle of the Front Range as seen from half way up Cloudsplitter Peak, for the hill's
sky shader to draw (hillSkyMat in src/vis/hill-land.js). No Blender in it: the land is numpy heights (ridges worn down where they are
steep, the way water does it), and since the camera stands still each column of the picture is one walk outwards along a bearing,
keeping whatever stands higher than all before it.

Writes tex/hz-range.jpg, 4096 x 384 (and hz-range-lite.jpg, 2048 x 192), three bands stacked:
  rows   0..127   the far range, 32 to 70 km off, snow on it, from +4.6 degrees down to -1.0
  rows 128..255   the near ridges and the valley floor, 6 to 26 km off, from +2.25 degrees down to -9.0
  rows 256..383   red = coverage of the far range, green = coverage of the near ridges, blue = haze on the near ridges
Two layers, because the car climbs 1,440 m: the shader slides each by its own distance, so the near ridges sink below you.
Colours are lit by the hill's sun with no haze baked in; the game hazes them toward its own horizon colour.
Columns run once round, the same mapping as the prairie horizon: the centre column looks along the game's -Z.

Run from the repo root:   python3.11 tools/blender/mountains.py [OUT_DIR]        (needs numpy, pillow and numba; about a minute)
"""
import sys, math
import numpy as np
from numba import njit
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else "tex"
W, H, SS = 4096, 128, 2                          # SS: columns and rows taken per pixel
EYE = 3600.0                                     # keep EYE, the bands and the distances in step with hillSkyMat
SUN = np.array([-0.35, 0.62, 0.70]); SUN[1] = 0.50; SUN /= np.linalg.norm(SUN)      # game axes (x, y up, z); a little lower than the game's, for relief


@njit
def carve(h, U, base, dx, dt, K, talus, its):
    """rivers cutting into rising ground (the stream power law, solved downstream to upstream), then loose slopes sliding to rest"""
    n = h.shape[0]; N = n * n; hf = h.ravel(); Uf = U.ravel(); bf = base.ravel()
    rcv = np.empty(N, np.int32); ln = np.empty(N, np.float32); A = np.empty(N, np.float32)
    dirs = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
    for it in range(its):
        for i in range(N):
            rcv[i] = i; ln[i] = dx; A[i] = dx * dx
            y, x = i // n, i % n
            if bf[i] or y == 0 or x == 0 or y == n - 1 or x == n - 1: continue
            best = 0.0
            for (a, b) in dirs:
                L = dx * (1.41421356 if a and b else 1.0); j = i + a * n + b; s = (hf[i] - hf[j]) / L
                if s > best: best = s; rcv[i] = j; ln[i] = L
        order = np.argsort(hf)
        for q in range(N - 1, -1, -1):
            i = order[q]
            if rcv[i] != i: A[rcv[i]] += A[i]
        for q in range(N):
            i = order[q]; y, x = i // n, i % n
            if bf[i] or y == 0 or x == 0 or y == n - 1 or x == n - 1: continue
            r = rcv[i]
            if r == i: hf[i] += dt * Uf[i]; continue
            f = K * dt * A[i] ** 0.45 / ln[i]
            v = (hf[i] + dt * Uf[i] + f * hf[r]) / (1 + f)
            hf[i] = min(v, hf[r] + talus * ln[i])
    return h


def up2(a, n):
    """twice as fine, smoothly"""
    m = a.shape[0]; p = np.clip((np.arange(n) + 0.5) * m / n - 0.5, 0, m - 1.001); i = p.astype(int); f = (p - i).astype(np.float32)
    r = a[i] * (1 - f)[:, None] + a[i + 1] * f[:, None]
    return r[:, i] * (1 - f) + r[:, i + 1] * f


def rough(n, seed, lo, hi):
    """noise with detail from lo to hi lumps across the map, -1..1 or so"""
    r = np.random.default_rng(seed); h = np.zeros((n, n), np.float32); a = 1.0; k = lo
    while k <= min(hi, n // 2): h += a * up2((r.random((k + 1, k + 1)) * 2 - 1).astype(np.float32), n); a *= 0.55; k *= 2
    return h


def range_map(size, n, uplift, seed, K, talus):
    """carve a square of land size metres across, rough first, then finer; uplift(x, z, rough) says where the mountains stand"""
    h = None
    for m, its in ((n // 8, 160), (n // 4, 60), (n // 2, 25), (n, 9)):
        c = (np.arange(m) + 0.5) / m * size - size / 2; x, z = np.meshgrid(c, c); w = rough(m, seed, 6, 64)
        U = uplift(x, z, w).astype(np.float32); base = U <= 0
        h = (rough(m, seed + 5, 8, m // 2) * 20 + 30).astype(np.float32) if h is None else up2(h, m) + rough(m, seed + m, m // 8, m // 2) * size / m * 0.16
        h = np.where(base, 0, np.maximum(h, 0)).astype(np.float32)
        h = carve(h, U, base, size / m, 1.0, K, talus, its)
        print("  %d: top %.0f" % (m, h.max()), flush=True)
    return h


class Field:
    """a height map read anywhere, smoothly"""
    def __init__(s, h, size, fn): s.h, s.size, s.fn = h, size, fn
    def __call__(s, x, z):
        n = s.h.shape[0]; u = np.clip((x / s.size + 0.5) * n - 0.5, 0, n - 1.001); v = np.clip((z / s.size + 0.5) * n - 0.5, 0, n - 1.001)
        i, j = u.astype(np.int32), v.astype(np.int32); f, g = u - i, v - j; H = s.h
        a = H[j, i] * (1 - f) + H[j, i + 1] * f; b = H[j + 1, i] * (1 - f) + H[j + 1, i + 1] * f
        return s.fn(a * (1 - g) + b * g, x, z)


def bump(v, a, b):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


NMAP = rough(1024, 5, 4, 512); NMAP = (NMAP - NMAP.min()) / (NMAP.max() - NMAP.min())
def noise(x, z, cell):
    """a repeating patchy 0..1 for ground colours; cell: how many metres one step of the map is"""
    return NMAP[(z / cell).astype(np.int64) & 1023, (x / cell).astype(np.int64) & 1023]


def near_up(x, z, w):
    r = np.hypot(x, z); return np.where(r < 5200, 0, 30 * bump(r, 5200, 12500) * np.clip(0.42 + 0.85 * w, 0.05, 1.5) + 1.2)


def far_up(x, z, w):
    r, a = np.hypot(x, z), np.arctan2(x, -z); mass = 0.6 + 0.4 * np.sin(a * 2 + 0.9) * np.sin(a * 3 - 0.4)      # high massifs with gaps between them
    return np.where(r < 29000, 0, 34 * np.exp(-((r - 48000) / 13000) ** 2) * mass * (0.7 + 0.35 * w) + 0.6)


def bake(fn, r0, r1, n, top, bot, tree, snow):
    """walk every bearing outwards; returns colour (linear), coverage and distance, at W x H"""
    cols, rows = W * SS, H * SS
    out = np.zeros((rows, cols, 3), np.float32); cov = np.zeros((rows, cols), np.float32); dist = np.zeros((rows, cols), np.float32)
    rr = np.geomspace(r0, r1, n).astype(np.float64)
    want = np.tan(np.radians(top + (bot - top) * (np.arange(rows) + 0.5) / rows))      # the slope each row looks along, top first
    e = 25.0
    for c0 in range(0, cols, 512):
        az = ((np.arange(c0, c0 + 512) + 0.5) / cols - 0.5) * 2 * np.pi
        sx, sz = np.sin(az)[None, :], -np.cos(az)[None, :]
        x, z = rr[:, None] * sx, rr[:, None] * sz
        h = fn(x, z); drop = rr[:, None] ** 2 / (2 * 7.4e6)                            # the earth's curve, less what the air bends back
        up = np.maximum.accumulate((h - drop - EYE) / rr[:, None], axis=0)
        for i in range(512):
            k = np.searchsorted(up[:, i], want)                                         # first step out that stands this high
            hit = k < n; kk = np.minimum(k, n - 1)
            q = np.where(hit)[0]
            if not len(q): continue
            ku = kk[q]; f = np.zeros(len(q)); pr = ku > 0
            u1, u0 = up[ku, i], up[np.maximum(ku - 1, 0), i]; f[pr] = ((want[q] - u0) / np.maximum(u1 - u0, 1e-9))[pr]
            rd = rr[np.maximum(ku - 1, 0)] + (rr[ku] - rr[np.maximum(ku - 1, 0)]) * f
            cov[q, c0 + i] = 1; dist[q, c0 + i] = rd
    az = ((np.arange(cols) + 0.5) / cols - 0.5) * 2 * np.pi
    q = np.nonzero(cov); rd = dist[q]; x, z = rd * np.sin(az[q[1]]), -rd * np.cos(az[q[1]])
    e = np.maximum(18.0, rd * 0.0011)                                                   # slopes over about a pixel, so nothing sparkles
    h = fn(x, z); hx, hz = (fn(x + e, z) - fn(x - e, z)) / (2 * e), (fn(x, z + e) - fn(x, z - e)) / (2 * e)
    N = np.stack([-hx, np.ones_like(hx), -hz], 1); N /= np.linalg.norm(N, axis=1, keepdims=True)
    lam = np.clip(N @ SUN, 0, None); sh = np.ones_like(lam)
    for s in (60, 130, 260, 480, 850, 1500, 2600):                                      # shadows: does anything toward the sun stand in the way
        sh = np.minimum(sh, np.clip(1 - (fn(x + SUN[0] * s, z + SUN[2] * s) - (h + SUN[1] * s)) / (0.10 * s), 0, 1))
    steep = np.hypot(hx, hz)
    n1 = noise(x, z, 14.0); n2 = noise(z, x, 5.0)
    st = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
    mix = lambda a, b, t: a + (b - a) * t[:, None]
    c = np.tile(np.array([0.115, 0.125, 0.045]), (len(h), 1))                            # meadow
    c = mix(c, np.array([0.20, 0.165, 0.085]), st(0.45, 0.75, n1))                       # dry grass
    wood = st(0.30, 0.52, n1 * 0.6 + n2 * 0.25 + 0.16) * (1 - st(tree - 150, tree + 60, h + (n2 - 0.5) * 160)) * (1 - st(1.0, 1.4, steep))
    c = mix(c, np.array([0.020, 0.036, 0.020]), wood)
    alp = st(tree - 60, tree + 260, h + (n1 - 0.5) * 300); c = mix(c, np.array([0.17, 0.14, 0.105]), alp * (1 - wood))
    rock = np.clip(st(0.74, 1.1, steep) + alp * st(0.40, 0.7, steep), 0, 1) * (1 - 0.7 * wood)
    c = mix(c, np.array([0.215, 0.175, 0.150]) * 1.0, rock)
    sn = st(snow - 260, snow + 260, h + (n1 - 0.5) * 420 - 380 * (steep - 0.55) + N[:, 2] * -260)    # lies longer on gentle ground and the shady side
    c = mix(c, np.array([0.80, 0.84, 0.90]), sn)
    lit = c * (np.array([1.35, 1.24, 1.05]) * (lam * sh)[:, None] * 1.25 + np.array([0.27, 0.34, 0.45]) * (0.55 + 0.45 * N[:, 1:2]))
    out[q] = lit
    box = lambda a: a.reshape(H, SS, W, SS, -1).mean((1, 3))
    A = box(cov); C = box(out) / np.maximum(A, 1e-3); D = box(dist) / np.maximum(A, 1e-3)
    m = A[..., 0]
    for y in range(H - 2, -1, -1):                                                      # empty sky takes the ridge's colour below it, so no dark rim is filtered in
        e0 = m[y] < 0.02; C[y][e0] = 0.5 * C[y + 1][e0] + 0.25 * (np.roll(C[y + 1], 1, 0) + np.roll(C[y + 1], -1, 0))[e0]; D[y][e0] = D[y + 1][e0]
    return C, m, D[..., 0]


near_h = Field(range_map(56000, 2048, near_up, 11, 0.16, 0.85), 56000, lambda h, x, z: 2560 + h)
far_h = Field(range_map(150000, 2048, far_up, 23, 0.1, 0.95), 150000, lambda h, x, z: 2500 + h)
if "--maps" in sys.argv: np.savez(OUT + "/maps.npz", n=near_h.h[::4, ::4], f=far_h.h[::4, ::4])
far = bake(far_h, 32000, 70000, 900, 4.6, -1.0, 3500, 4300)
near = bake(near_h, 6000, 26000, 1500, 2.25, -9.0, 3420, 4200)
srgb = lambda c: np.clip(np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - 0.055), 0, 1)
mask = np.stack([far[1], near[1], 1 - np.exp(-near[2] / 24000)], -1)
im = np.concatenate([srgb(far[0]), srgb(near[0]), mask], 0)
pic = Image.fromarray((im * 255 + 0.5).astype(np.uint8))
pic.save(OUT + "/hz-range.jpg", quality=86, subsampling=0, progressive=True, optimize=True)
pic.resize((2048, 192), Image.BOX).save(OUT + "/hz-range-lite.jpg", quality=80, subsampling=0, progressive=True, optimize=True)
print("far cover %.2f near %.2f, haze %.2f..%.2f" % (far[1].mean(), near[1].mean(), mask[..., 2].min(), mask[..., 2].max()))
