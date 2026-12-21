#!/usr/bin/env python3
"""Render the prairie trees the event scenes stand behind the fence (tex/trees.jpg, tex/trees-lite.jpg).

  python3.11 -m pip install bpy pillow numpy        # Blender as a Python module (bpy 5.0.1 was used; it needs Python 3.11)
  python3.11 tools/blender/trees.py [--out tex] [--only aspen] [--preview DIR] [--spp 48]

Five trees that grow round Saskatoon, grown here in code (no downloads): a trembling aspen, a clump of three aspens, a
Manitoba maple, and two white spruces. Each is a real branch-and-leaf model (20,000 to 90,000 leaves or needle tufts),
drawn side on. The game shows them as flat cards that turn to the camera (src/vis/trees.js), so a tree costs two
triangles however many leaves it has.

The picture is 1024 x 1024 (Lite: 512 x 512), the trees side by side, 512 px tall, feet on the bottom edge:
  top half     colour under an even overcast sky, so the shade between the branches is in it but no sun is.
               Stored as sqrt(colour / GAIN); empty space is filled with the nearest leaf colour so edges have no halo.
  bottom half  red = coverage, green = the way the leaves face left to right, blue = the way they face down to up
               (0.5 = straight at you). The game lights the card with those, so the sunny side of a tree is the sunny side.
CELLS (width in px, height of the 512 px in metres) must match TREE_CELLS in src/vis/trees.js.
"""
import argparse, math, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
import bpy

GAIN = 0.4
CELLS = [("aspen", 160, 14.0), ("clump", 240, 13.0), ("maple", 320, 11.0), ("spruce", 184, 15.0), ("spruce2", 120, 13.0)]
LEVEL = {"aspen": 0.170, "clump": 0.165, "maple": 0.140, "spruce": 0.085, "spruce2": 0.090}      # how light the outer leaves come out (linear)
CH, SS = 512, 2          # cell height, supersampling
TAU = math.tau


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def perp(d, rng):
    v = np.cross(d, rng.normal(size=3))
    return unit(v)


class Tree:
    """Branches as tapered tubes, leaves as four-cornered blades; every leaf also carries the soft direction it is lit from."""

    def __init__(self, seed):
        self.rng = np.random.default_rng(seed)
        self.tubes, self.leaf = [], []

    def tube(self, pts, r0, r1):
        self.tubes.append((np.asarray(pts, float), r0, r1))

    def limb(self, p, d, length, r0, r1, wob=0.1, up=0.0, n=8):
        """a wandering limb; up > 0 lifts it toward the light, < 0 lets it droop"""
        pts, dirs = [np.array(p, float)], []
        d = unit(np.array(d, float))
        for _ in range(n):
            d = unit(d + self.rng.normal(size=3) * wob + np.array([0, 0, up]))
            dirs.append(d)
            pts.append(pts[-1] + d * length / n)
        self.tube(pts, r0, r1)
        return np.array(pts), np.array(dirs)

    def leaves(self, c, n, spread, size, axis_z, tint=0.0, narrow=0.75):
        """n leaves in a tuft round c; axis_z = height of the point the whole crown faces away from"""
        r = self.rng
        off = r.normal(size=(n, 3)) * spread * np.array([1, 1, 0.72])
        p = c + off
        crown = p - np.array([0, 0, axis_z])
        crown[:, 2] *= 0.8
        nrm = unit(unit(off) * 0.62 + unit(crown) * 0.75 + np.array([0, 0, 0.12]))
        self.leaf.append((p, nrm, np.full(n, size) * r.uniform(0.7, 1.25, n), np.full(n, narrow),
                          np.clip(r.normal(tint, 0.16, n), -1, 1), None))

    def needles(self, p, d, size, crown):
        n = len(p)
        r = self.rng
        self.leaf.append((p, unit(crown), size * r.uniform(0.7, 1.25, n), np.full(n, 0.22), np.clip(r.normal(0, 0.25, n), -1, 1), d))

    # ---- species
    def aspen(self, H, x=0.0, y=0.0, lean=(0, 0), bare=0.27, R=2.1):
        """a pale straight trunk, bare below, an oval crown of fine fluttering tufts"""
        r = self.rng
        tr, td = self.limb((x, y, -0.1), (lean[0], lean[1], 1), H * 0.95, 0.017 * H * 0.75, 0.02, 0.035, 0.03, 16)
        for i in range(44):
            t = bare + (0.97 - bare) * (i + r.uniform(0, 1)) / 44
            k = t * 16
            a = int(min(k, 15))
            p = tr[a] + (tr[a + 1] - tr[a]) * (k - a)
            s = (t - bare) / (1 - bare)
            L = R * (0.22 + 0.95 * math.sin(math.pi * (s ** 0.72 * 0.9 + 0.1)) ** 0.9) * r.uniform(0.62, 1.08)
            az = i * 2.4 + r.uniform(-0.5, 0.5)
            pt, _ = self.limb(p, (math.cos(az), math.sin(az), 0.35 + s * 0.8), L, 0.035 * (1.2 - s), 0.006, 0.12, 0.06, 6)
            for q in range(2, 7):
                self.twig(pt[q], x, y, H * (bare + 0.33), 0.17 + 0.12 * L, 0.125, int(70 + 45 * L))

    def twig(self, p, x, y, z, spread, size, n):
        r = self.rng
        for _ in range(2):
            c = p + r.normal(size=3) * spread * 0.9
            self.leaves(c - np.array([x, y, 0]), max(8, n // 3), spread * 0.62, size, z, r.normal(0, 0.18))
            if x or y:
                l = self.leaf[-1]
                self.leaf[-1] = (l[0] + np.array([x, y, 0]),) + l[1:]

    def maple(self, H):
        """Manitoba maple: a short dark trunk that forks low, a wide lumpy crown with sky holes"""
        r = self.rng
        tr, _ = self.limb((0, 0, -0.1), (0.05, 0, 1), H * 0.27, 0.27, 0.2, 0.05, 0.02, 5)
        for i, tilt in enumerate((0.05, 0.28, 0.34, 0.4, 0.75, 0.85, 0.95, 1.05, 1.15)):
            az = i * 2.4 + r.uniform(-0.3, 0.3)
            L = H * (0.60 - 0.24 * tilt) * r.uniform(0.92, 1.06)
            a, ad = self.limb(tr[-1 if tilt < 0.7 else -2], (math.cos(az) * tilt, math.sin(az) * tilt, 0.8), L, 0.13, 0.03, 0.11, 0.02, 9)
            for q in range(2, 10):
                for _ in range(2):
                    az2 = r.uniform(0, TAU)
                    L2 = H * r.uniform(0.11, 0.2) * (1.15 - q * 0.045)
                    b, _bd = self.limb(a[q], ad[q - 1] * 0.5 + np.array([math.cos(az2), math.sin(az2), r.uniform(-0.15, 0.5)]), L2, 0.04, 0.007, 0.18, 0.0, 5)
                    for w in range(2, 6):
                        self.leaves(b[w] + r.normal(size=3) * 0.16, 62, 0.28, 0.128, H * 0.5, r.normal(0, 0.22), 0.7)

    def spruce(self, H, R, dens=1.0):
        """white spruce: whorls of boughs that sag and turn up at the tip, dressed almost to the ground"""
        r = self.rng
        self.limb((0, 0, -0.1), (0, 0, 1), H * 0.99, 0.017 * H * 0.7, 0.01, 0.006, 0.02, 14)
        z = 0.45
        while z < H * 0.965:
            s = z / H
            prof = R * (1 - s) ** 0.82 * min(1, 0.72 + s * 2.2) + 0.02
            nb = max(4, int(round((8 - 3 * s) * dens)))
            a0 = r.uniform(0, TAU)
            for b in range(nb):
                az = a0 + b * TAU / nb + r.uniform(-0.25, 0.25)
                L = prof * r.uniform(0.72, 1.12)
                out = np.array([math.cos(az), math.sin(az), 0.0])
                m = 9
                t = np.linspace(0, 1, m)
                droop = -0.30 * L * np.sin(t * math.pi * 0.62) * (1.15 - s) + 0.16 * L * t ** 3 + (s ** 3) * L * 0.9 * t
                pts = np.array([0, 0, z]) + np.outer(t * L, out)
                pts[:, 2] += droop + r.uniform(-0.05, 0.05)
                self.tube(pts, 0.018 + 0.012 * L, 0.004)
                side = np.array([-out[1], out[0], 0])
                nt = max(4, int(L / 0.085))
                tt = r.uniform(0.12, 1.0, nt) ** 0.8
                base = np.stack([np.interp(tt, t, pts[:, c]) for c in range(3)], 1)
                sg = np.where(r.uniform(size=nt) < 0.5, -1, 1)[:, None]
                td = unit(out * 0.75 + side * sg * r.uniform(0.4, 1.0, (nt, 1)) + np.array([0, 0, -0.32]) + r.normal(size=(nt, 3)) * 0.12)
                tl = (0.10 + 0.34 * L * (1.05 - tt))[:, None] * r.uniform(0.6, 1.1, (nt, 1))
                k = 13
                f = np.tile(np.linspace(0.05, 1, k), nt)[:, None]
                P = np.repeat(base, k, 0) + np.repeat(td * tl, k, 0) * f
                D = unit(np.repeat(td, k, 0) * 0.8 + r.normal(size=(nt * k, 3)) * 0.55)
                P = P + D * 0.03
                rad = P * np.array([1, 1, 0])
                ny = np.array([0, 0, 1.0]) * (0.38 + 0.5 * (np.repeat(tt, k)[:, None]))
                self.needles(P, D, 0.125 * (1.12 - 0.78 * s), unit(rad) + ny + r.normal(size=(nt * k, 3)) * 0.16)
            z += r.uniform(0.17, 0.27) * (1.12 - 0.45 * s)

    # ---- meshes
    def bark_mesh(self):
        V, F, n = [], [], 0
        k = 7
        ang = np.arange(k) * TAU / k
        for pts, r0, r1 in self.tubes:
            d = np.gradient(pts, axis=0)
            d = unit(d)
            ref = np.array([1.0, 0, 0]) if abs(d[0][0]) < 0.8 else np.array([0, 1.0, 0])
            u = unit(np.cross(d, ref))
            v = np.cross(d, u)
            rr = np.linspace(1, 0, len(pts)) * (r0 - r1) + r1
            if pts[0][2] < 0.05:
                rr[0] *= 1.35
            ring = pts[:, None] + rr[:, None, None] * (u[:, None] * np.cos(ang)[None, :, None] + v[:, None] * np.sin(ang)[None, :, None])
            V.append(ring.reshape(-1, 3))
            a = np.arange((len(pts) - 1) * k).reshape(-1, k)
            b = np.roll(a, -1, 1)
            F.append(np.stack([a, b, b + k, a + k], -1).reshape(-1, 4) + n)
            n += len(pts) * k
        return np.concatenate(V), np.concatenate(F)

    def leaf_mesh(self):
        p, nr, sz, nar, tint = (np.concatenate([l[i] for l in self.leaf]) for i in range(5))
        d = np.concatenate([l[5] if l[5] is not None else np.full((len(l[0]), 3), np.nan) for l in self.leaf])
        n = len(p)
        r = self.rng
        face = unit(nr * 0.55 + r.normal(size=(n, 3)) * 0.6)
        along = np.where(np.isnan(d), unit(np.cross(face, r.normal(size=(n, 3)))), d)
        wide = unit(np.cross(along, face))
        L, W = along * sz[:, None] * 0.5, wide * (sz * nar)[:, None] * 0.5
        V = np.stack([p - L, p + W - L * 0.1, p + L, p - W - L * 0.1], 1).reshape(-1, 3)
        return V, np.arange(n * 4).reshape(-1, 4), np.repeat(nr, 4, 0), np.repeat(tint, 4)


def add_mesh(name, V, F, attrs, mat):
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(V)); me.vertices.foreach_set("co", V.astype(np.float32).ravel())
    me.loops.add(F.size); me.loops.foreach_set("vertex_index", F.astype(np.int32).ravel())
    me.polygons.add(len(F)); me.polygons.foreach_set("loop_start", np.arange(0, F.size, 4, dtype=np.int32))
    for k, (typ, arr) in attrs.items():
        a = me.attributes.new(k, typ, "POINT")
        a.data.foreach_set("vector" if typ == "FLOAT_VECTOR" else "value", arr.astype(np.float32).ravel())
    me.update(calc_edges=True)
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o


def nodes(m):
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    return t, t.nodes.new("ShaderNodeOutputMaterial")


def leaf_mat(dark, mid, light, through):
    m = bpy.data.materials.new("leaf")
    t, out = nodes(m)
    at = t.nodes.new("ShaderNodeAttribute"); at.attribute_name = "tint"
    mr = t.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -0.6; mr.inputs["From Max"].default_value = 0.6
    cr = t.nodes.new("ShaderNodeValToRGB")
    e = cr.color_ramp.elements
    e[0].color = (*dark, 1); e[1].color = (*light, 1); x = e.new(0.5); x.color = (*mid, 1)
    df, tl, mx = t.nodes.new("ShaderNodeBsdfDiffuse"), t.nodes.new("ShaderNodeBsdfTranslucent"), t.nodes.new("ShaderNodeMixShader")
    mx.inputs[0].default_value = through
    L = t.links.new
    L(at.outputs["Fac"], mr.inputs["Value"]); L(mr.outputs[0], cr.inputs[0]); L(cr.outputs[0], df.inputs[0]); L(cr.outputs[0], tl.inputs[0])
    L(df.outputs[0], mx.inputs[1]); L(tl.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    return m


def bark_mat(a, b, scale):
    """two bark tones in stretched noise: dark scars across an aspen, ridges up a maple"""
    m = bpy.data.materials.new("bark")
    t, out = nodes(m)
    tc, mp, ns, cr, df = (t.nodes.new(n) for n in ("ShaderNodeTexCoord", "ShaderNodeMapping", "ShaderNodeTexNoise", "ShaderNodeValToRGB", "ShaderNodeBsdfDiffuse"))
    mp.inputs["Scale"].default_value = scale
    ns.inputs["Scale"].default_value = 1.0
    cr.color_ramp.elements[0].position = 0.36; cr.color_ramp.elements[1].position = 0.48
    cr.color_ramp.elements[0].color = (*b, 1); cr.color_ramp.elements[1].color = (*a, 1)
    L = t.links.new
    L(tc.outputs["Object"], mp.inputs[0]); L(mp.outputs[0], ns.inputs[0]); L(ns.outputs[0], cr.inputs[0]); L(cr.outputs[0], df.inputs[0]); L(df.outputs[0], out.inputs[0])
    return m


def face_mat():
    """the data render: the soft leaf direction as a flat colour, 0..1"""
    m = bpy.data.materials.new("face")
    t, out = nodes(m)
    at = t.nodes.new("ShaderNodeAttribute"); at.attribute_name = "face"
    ma = t.nodes.new("ShaderNodeVectorMath"); ma.operation = "MULTIPLY_ADD"
    ma.inputs[1].default_value = (0.5, 0.5, 0.5); ma.inputs[2].default_value = (0.5, 0.5, 0.5)
    em = t.nodes.new("ShaderNodeEmission")
    t.links.new(at.outputs["Vector"], ma.inputs[0]); t.links.new(ma.outputs[0], em.inputs[0]); t.links.new(em.outputs[0], out.inputs[0])
    return m


LOOK = {   # leaf dark / mid / light (linear), light let through, bark light / dark / noise stretch
    "aspen":  ((0.060, 0.105, 0.022), (0.105, 0.172, 0.040), (0.170, 0.235, 0.065), 0.42, (0.25, 0.245, 0.205), (0.04, 0.037, 0.03), (3, 3, 9)),
    "maple":  ((0.048, 0.088, 0.018), (0.085, 0.145, 0.030), (0.140, 0.195, 0.048), 0.40, (0.085, 0.070, 0.055), (0.035, 0.028, 0.022), (16, 16, 2.5)),
    "spruce": ((0.030, 0.056, 0.034), (0.050, 0.086, 0.052), (0.082, 0.122, 0.074), 0.15, (0.045, 0.036, 0.030), (0.020, 0.017, 0.014), (12, 12, 5)),
}


def grow(name):
    if name == "aspen":
        t = Tree(11); t.aspen(13.2, R=1.85); return t, "aspen"
    if name == "clump":
        t = Tree(29)
        t.aspen(12.2, 0.25, 0.2, (0.02, 0), 0.25, 1.55); t.aspen(10.2, -1.25, 0.7, (-0.03, 0), 0.24, 1.3); t.aspen(8.4, 1.45, -0.6, (0.03, 0), 0.2, 1.15)
        return t, "aspen"
    if name == "maple":
        t = Tree(14); t.maple(10.0); return t, "maple"
    if name == "spruce":
        t = Tree(3); t.spruce(14.6, 2.75); return t, "spruce"
    t = Tree(8); t.spruce(12.6, 1.5, 0.9); return t, "spruce"


def render(name, W, H_m, spp):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    tree, look = grow(name)
    K = LOOK[look]
    V, F, N, T = tree.leaf_mesh()
    print(name, len(F), "leaves; half width", round(float(np.quantile(abs(V[:, 0]), 0.998)), 2), "of", round(H_m * W / CH / 2, 2), "top", round(float(V[:, 2].max()), 2))
    leaf = add_mesh("leaf", V, F, {"face": ("FLOAT_VECTOR", N), "tint": ("FLOAT", T)}, leaf_mat(*K[:4]))
    BV, BF = tree.bark_mesh()
    bn = np.repeat([[0.0, -1.0, 0.1]], len(BV), 0)
    bark = add_mesh("bark", BV, BF, {"face": ("FLOAT_VECTOR", bn)}, bark_mat(*K[4:]))
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = "ORTHO"; cam.data.ortho_scale = H_m * max(1, W / CH)
    cam.data.sensor_fit = "AUTO"
    cam.location = (0, -40, H_m / 2); cam.rotation_euler = (math.pi / 2, 0, 0); cam.data.clip_end = 100
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes["Background"]
    g, sep, mr = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeSeparateXYZ"), nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = -0.5; mr.inputs["From Max"].default_value = 0.9; mr.inputs["To Min"].default_value = 0.55; mr.inputs["To Max"].default_value = 1.55
    nt.links.new(g.outputs["Generated"], sep.inputs[0]); nt.links.new(sep.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], bg.inputs["Strength"])
    r = sc.render
    r.engine = "CYCLES"; sc.cycles.device = "CPU"; r.resolution_x, r.resolution_y = W * SS, CH * SS; r.film_transparent = True
    sc.cycles.max_bounces = 6; sc.cycles.transparent_max_bounces = 4; sc.cycles.use_denoising = False
    sc.view_settings.view_transform = "Raw"
    r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_mode = "RGBA"; r.image_settings.color_depth = "32"

    def shoot(n):
        sc.cycles.samples = n
        with tempfile.TemporaryDirectory() as d:
            r.filepath = d + "/a.exr"
            bpy.ops.render.render(write_still=True)
            im = bpy.data.images.load(d + "/a.exr"); im.colorspace_settings.name = "Non-Color"
            a = np.empty(W * SS * CH * SS * 4, np.float32); im.pixels.foreach_get(a)
            bpy.data.images.remove(im)
        a = a.reshape(CH * SS, W * SS, 4)[::-1]
        return a.reshape(CH, SS, W, SS, 4).mean((1, 3))        # premultiplied, so a plain mean is right
    lit = shoot(spp)
    f = face_mat()
    for o in (leaf, bark):
        o.data.materials.clear(); o.data.materials.append(f)
    sc.cycles.max_bounces = 0
    return lit, shoot(12)


def fill(rgb, a):
    """spread the colours outward into empty space (push-pull), so mipmaps and JPEG blocks at an edge stay leaf-coloured"""
    lv = [(rgb * a[..., None], a)]
    while min(lv[-1][1].shape) > 1:
        c, w = lv[-1]
        h, k = c.shape[0] // 2 * 2, c.shape[1] // 2 * 2
        c, w = c[:h, :k], w[:h, :k]
        lv.append((c.reshape(h // 2, 2, k // 2, 2, 3).mean((1, 3)), w.reshape(h // 2, 2, k // 2, 2).mean((1, 3))))
    c, w = lv[-1]
    cur = c / np.maximum(w, 1e-6)[..., None]
    for c, w in reversed(lv[:-1]):
        up = np.asarray(cur)
        up = up.repeat(2, 0).repeat(2, 1)
        up = np.pad(up, ((0, max(0, c.shape[0] - up.shape[0])), (0, max(0, c.shape[1] - up.shape[1])), (0, 0)), "edge")[:c.shape[0], :c.shape[1]]
        k = np.clip(w, 0, 1)[..., None]
        cur = c / np.maximum(w, 1e-6)[..., None] * k + up * (1 - k)
    return cur


def main():
    ap = argparse.ArgumentParser()
    here = Path(__file__).resolve().parents[2]
    ap.add_argument("--out", default=str(here / "tex")); ap.add_argument("--only"); ap.add_argument("--preview")
    ap.add_argument("--spp", type=int, default=48); ap.add_argument("--quality", type=int, default=48)
    o = ap.parse_args()
    col, dat, x = np.zeros((CH, 1024, 3), np.float32), np.zeros((CH, 1024, 3), np.float32), 0
    dat[..., 1:] = 0.5
    for name, W, H in CELLS:
        if not o.only or name in o.only.split(","):
            lit, face = render(name, W, H, o.spp)
            a = np.clip(lit[..., 3], 0, 1)
            c = fill(lit[..., :3] / np.maximum(lit[..., 3:], 1e-4), a)
            lum = c @ np.array([0.2126, 0.7152, 0.0722])
            c *= LEVEL[name] / np.quantile(lum[a > 0.6], 0.7)      # shade between leaves costs light: bring the sunlit leaves back to leaf colour
            fa = fill(face[..., :3] / np.maximum(face[..., 3:], 1e-4), np.clip(face[..., 3], 0, 1))
            edge = np.ones_like(a); edge[:, :2] = edge[:, -2:] = 0; edge[:2] = 0      # a clear border, so a neighbour never bleeds in
            col[:, x:x + W] = np.sqrt(np.clip(c / GAIN, 0, 1))
            dat[:, x:x + W] = np.stack([a * edge, fa[..., 0], fa[..., 2]], -1)
        x += W
    img = Image.fromarray((np.concatenate([col, dat]) * 255 + 0.5).clip(0, 255).astype(np.uint8), "RGB")
    # the leaf directions go in soft (a tuft at a time, not a leaf at a time): the light reads the same and the file is a third smaller
    soft = img.crop((0, CH, 1024, 2 * CH)).filter(ImageFilter.GaussianBlur(2.5)).split()
    cov = img.crop((0, CH, 1024, 2 * CH)).split()[0]
    img.paste(Image.merge("RGB", (cov, soft[1], soft[2])), (0, CH))
    if o.preview:
        P = Path(o.preview); P.mkdir(parents=True, exist_ok=True); img.save(P / "trees-raw.png")
        a = dat[..., :1]; bgc = np.array([0.62, 0.72, 0.84])
        look = np.sqrt(np.clip(col ** 2 * GAIN * 2.4, 0, 1)) * a + bgc * (1 - a)
        Image.fromarray((look * 255).astype(np.uint8)).save(P / "trees-look.png")
    if not o.only:
        out = Path(o.out)
        img.save(out / "trees.jpg", quality=o.quality, subsampling=0, optimize=True, progressive=True)
        img.resize((512, 512), Image.BOX).save(out / "trees-lite.jpg", quality=o.quality, subsampling=0, optimize=True, progressive=True)
        for f in ("trees.jpg", "trees-lite.jpg"):
            print(f, (out / f).stat().st_size)


main()
