"""Shapes and baking for the garage and test cell (rooms.py builds the rooms with these).

A room is one list of triangles. Every corner carries a colour, how rough and how metal it is, and, once baked, the light that
falls on it, so the game needs no pictures for anything but the floor, walls and roof (those are big and flat: their light goes into
a picture, their surface into a small repeating tile). Boxes have softened edges: 24 corners whose slopes point straight out of
the big faces, so the narrow edge faces between them shade as if rounded.

Units and axes are the game's: x right, y up, z toward the opening camera, 8.4 units a metre.
"""
import math
import bpy  # noqa: F401  (first: it brings mathutils)
import numpy as np

MAX_EDGE = 3.0          # a long face is cut into pieces no longer than this: light is stored at the corners


def lin(hexv):
    """0xrrggbb as linear light"""
    c = np.array([(hexv >> 16) & 255, (hexv >> 8) & 255, hexv & 255]) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


class Mat:
    def __init__(self, hexv, rough=0.6, metal=0.0, emit=0.0, emit_hex=None):
        self.rgb, self.rough, self.metal, self.emit = lin(hexv), rough, metal, emit
        self.emit_rgb = lin(emit_hex) if emit_hex is not None else self.rgb


def rot(ax, a):
    c, s = math.cos(a), math.sin(a)
    m = np.eye(4)
    i, j = {"x": (1, 2), "y": (2, 0), "z": (0, 1)}[ax]
    m[i, i] = c; m[i, j] = -s; m[j, i] = s; m[j, j] = c
    return m


def at(x=0, y=0, z=0, ry=0.0, rx=0.0, rz=0.0):
    m = np.eye(4)
    m[:3, 3] = (x, y, z)
    return m @ rot("y", ry) @ rot("x", rx) @ rot("z", rz)


class Room:
    def __init__(self):
        self.v, self.n, self.c, self.pm, self.tri, self.grp, self.mats = [], [], [], [], [], [], []
        self.count = 0
        self.stack = [np.eye(4)]
        self.group = ""
        self.cut = MAX_EDGE

    # ---- placing
    def push(self, m): self.stack.append(self.stack[-1] @ m)
    def pop(self): self.stack.pop()

    def add(self, v, n, tri, mat, m=None):
        M = self.stack[-1] if m is None else self.stack[-1] @ m
        v = np.asarray(v, float); n = np.asarray(n, float); tri = np.asarray(tri, int)
        vw = v @ M[:3, :3].T + M[:3, 3]
        nw = n @ np.linalg.inv(M[:3, :3])
        nw /= np.maximum(np.linalg.norm(nw, axis=1, keepdims=True), 1e-9)
        self.v.append(vw); self.n.append(nw); self.tri.append(tri + self.count)
        self.c.append(np.repeat(mat.rgb[None], len(v), 0))
        self.pm.append(np.repeat(np.array([[mat.rough, mat.metal, mat.emit]]), len(v), 0))
        self.grp += [self.group] * len(tri)
        self.mats.append((mat, len(v)))
        self.count += len(v)

    # ---- shapes
    def box(self, mat, w, h, d, x=0, y=0, z=0, r=0.06, ry=0.0, rx=0.0, rz=0.0, cut=None, skip=""):
        """w x h x d, centred on x, y, z, edges softened by r. skip: faces nobody sees ("-y" its foot, "+x-z" two of them)"""
        r = min(r, 0.32 * min(w, h, d)); cut = cut or self.cut
        s = np.array([w, h, d]) / 2.0
        V, N, T = [], [], []
        ring = {}
        for ax in range(3):
            u, vv = (ax + 1) % 3, (ax + 2) % 3
            for sg in (1, -1):
                if ("+" if sg > 0 else "-") + "xyz"[ax] in skip:
                    continue
                nu, nv = max(1, math.ceil(2 * s[u] / cut)), max(1, math.ceil(2 * s[vv] / cut))
                base = len(V)
                for i in range(nu + 1):
                    for j in range(nv + 1):
                        p = np.zeros(3); q = np.zeros(3)
                        p[ax] = sg * s[ax]
                        p[u] = -s[u] + r + (2 * s[u] - 2 * r) * i / nu
                        p[vv] = -s[vv] + r + (2 * s[vv] - 2 * r) * j / nv
                        q[ax] = sg
                        V.append(p); N.append(q)
                for i in range(nu):
                    for j in range(nv):
                        a, b, c, e = base + i * (nv + 1) + j, base + (i + 1) * (nv + 1) + j, base + (i + 1) * (nv + 1) + j + 1, base + i * (nv + 1) + j + 1
                        T += [(a, b, c), (a, c, e)] if sg > 0 else [(a, c, b), (a, e, c)]
                ring[(ax, sg)] = (base, nu, nv)
        if r > 0:
            idx = lambda ax, sg, i, j: ring[(ax, sg)][0] + i * (ring[(ax, sg)][2] + 1) + j
            # the strip along each edge joins the two faces that meet there
            for ax in range(3):                       # the edge runs along ax
                u, vv = (ax + 1) % 3, (ax + 2) % 3
                for su in (1, -1):
                    for sv in (1, -1):
                        if (u, su) not in ring or (vv, sv) not in ring:
                            continue
                        # face u: its own (u+1, u+2) = (vv, ax); face vv: (ax, u)
                        bu, nuu, nuv = ring[(u, su)]
                        bv, nvu, nvv = ring[(vv, sv)]
                        iu = nuu if sv > 0 else 0
                        jv = nvv if su > 0 else 0
                        k = nuv                       # cuts along ax are the same on both
                        for t in range(k):
                            a, b = idx(u, su, iu, t), idx(u, su, iu, t + 1)
                            c, e = idx(vv, sv, t, jv), idx(vv, sv, t + 1, jv)
                            T += [(a, c, b), (b, c, e)] if su * sv > 0 else [(a, b, c), (b, e, c)]
            for sx in (1, -1):
                for sy in (1, -1):
                    for sz in (1, -1):
                        if not all(k in ring for k in ((0, sx), (1, sy), (2, sz))):
                            continue
                        f = lambda ax, sg, a, b: idx(ax, sg, ring[(ax, sg)][1] if a > 0 else 0, ring[(ax, sg)][2] if b > 0 else 0)
                        a, b, c = f(0, sx, sy, sz), f(1, sy, sz, sx), f(2, sz, sx, sy)
                        T.append((a, b, c) if sx * sy * sz > 0 else (a, c, b))
        self.add(V, N, T, mat, at(x, y, z, ry, rx, rz))

    def lathe(self, mat, prof, seg=20, x=0, y=0, z=0, ry=0.0, rx=0.0, rz=0.0, a0=0.0, a1=2 * math.pi):
        """prof: (radius, height) from the top centre out and down, or any open line; None between points breaks the shading there"""
        V, N, T = [], [], []
        runs, cur = [], []
        for p in prof:
            if p is None:
                runs.append(cur); cur = [cur[-1]]
            else:
                cur.append(p)
        runs.append(cur)
        full = abs(a1 - a0 - 2 * math.pi) < 1e-6
        for run in runs:
            pts = [run[0]]
            for p in run[1:]:                          # cut long straight runs, for the light
                q = pts[-1]; L = math.hypot(p[0] - q[0], p[1] - q[1]); k = max(1, math.ceil(L / (2 * self.cut)))
                pts += [(q[0] + (p[0] - q[0]) * t / k, q[1] + (p[1] - q[1]) * t / k) for t in range(1, k + 1)]
            pts = np.array(pts, float)
            seg_n = np.stack([-(pts[1:, 1] - pts[:-1, 1]), pts[1:, 0] - pts[:-1, 0]], 1)
            seg_n /= np.maximum(np.linalg.norm(seg_n, axis=1, keepdims=True), 1e-9)
            pn = np.zeros_like(pts); pn[:-1] += seg_n; pn[1:] += seg_n
            pn /= np.maximum(np.linalg.norm(pn, axis=1, keepdims=True), 1e-9)
            base = len(V)
            for s in range(seg + 1):
                a = a0 + (a1 - a0) * s / seg
                ca, sa = math.cos(a), math.sin(a)
                for (r, h), (nr, nh) in zip(pts, pn):
                    V.append((r * ca, h, r * sa)); N.append((nr * ca, nh, nr * sa))
            m = len(pts)
            for s in range(seg):
                for i in range(m - 1):
                    a, b, c, e = base + s * m + i, base + (s + 1) * m + i, base + (s + 1) * m + i + 1, base + s * m + i + 1
                    if pts[i][0] > 1e-6: T.append((a, b, c))
                    if pts[i + 1][0] > 1e-6: T.append((a, c, e))
        # the profile runs top to bottom on the outside: turn it if the first triangle faces in
        V, N, T = np.array(V), np.array(N), np.array(T)
        fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
        flip = np.einsum("ij,ij->i", fn, N[T[:, 0]]) < 0
        T[flip] = T[flip][:, ::-1]
        self.add(V, N, T, mat, at(x, y, z, ry, rx, rz))

    def cyl(self, mat, r, h, x=0, y=0, z=0, seg=16, r2=None, bev=0.05, lying=None, caps=True, ry=0.0):
        """centred; r2: the bottom's radius. lying: "x" or "z" """
        r2 = r if r2 is None else r2
        if max(r, r2) < 0.45:                          # small things: fewer sides, no softened rim
            seg, bev = min(seg, 6 if r < 0.15 else 8 if r < 0.3 else 10), 0.0
        b = min(bev, 0.3 * min(r, r2), 0.3 * h)
        p = [(0, h / 2), (r - b, h / 2), None, (r - b, h / 2), (r, h / 2 - b), None, (r, h / 2 - b), (r2, -h / 2 + b), None, (r2, -h / 2 + b), (r2 - b, -h / 2), None, (r2 - b, -h / 2), (0, -h / 2)]
        if bev == 0:
            p = [(0, h / 2), (r, h / 2), None, (r, h / 2), (r2, -h / 2), None, (r2, -h / 2), (0, -h / 2)]
        if not caps:
            p = [(r, h / 2), (r2, -h / 2)]
        self.push(at(x, y, z, ry))
        self.lathe(mat, p, seg, rz=math.pi / 2 if lying == "x" else 0.0, rx=math.pi / 2 if lying == "z" else 0.0)
        self.pop()

    def tube(self, mat, pts, r, seg=8, closed=False, smooth=0):
        """a pipe or a cable through pts; smooth: rounds the path (steps between points)"""
        P = np.array(pts, float)
        if smooth:
            Q = []
            n = len(P)
            for i in range(n if closed else n - 1):
                p0, p1, p2, p3 = P[(i - 1) % n if closed else max(i - 1, 0)], P[i], P[(i + 1) % n], P[(i + 2) % n if closed else min(i + 2, n - 1)]
                for t in np.arange(smooth) / smooth:
                    Q.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
            if not closed:
                Q.append(P[-1])
            P = np.array(Q)
        n = len(P)
        tan = np.array([(P[(i + 1) % n] - P[i - 1]) if closed else (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]) for i in range(n)])
        tan /= np.maximum(np.linalg.norm(tan, axis=1, keepdims=True), 1e-9)
        up = np.array([0, 1.0, 0]) if abs(tan[0][1]) < 0.9 else np.array([1.0, 0, 0])
        V, N, T = [], [], []
        for i in range(n):
            s = np.cross(tan[i], up); s /= max(np.linalg.norm(s), 1e-9)
            up = np.cross(s, tan[i])
            for k in range(seg):
                a = 2 * math.pi * k / seg
                d = s * math.cos(a) + up * math.sin(a)
                V.append(P[i] + d * r); N.append(d)
        for i in range(n if closed else n - 1):
            for k in range(seg):
                a, b = i * seg + k, i * seg + (k + 1) % seg
                c, e = ((i + 1) % n) * seg + (k + 1) % seg, ((i + 1) % n) * seg + k
                T += [(a, b, c), (a, c, e)]
        V, N, T = np.array(V), np.array(N), np.array(T)
        fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
        flip = np.einsum("ij,ij->i", fn, N[T[:, 0]]) < 0
        T[flip] = T[flip][:, ::-1]
        self.add(V, N, T, mat)

    def quad(self, mat, w, h, x=0, y=0, z=0, ry=0.0, rx=0.0):
        self.add([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [(0, 0, 1)] * 4, [(0, 1, 2), (0, 2, 3)], mat, at(x, y, z, ry, rx))

    def prism(self, mat, pts, t, x=0, y=0, z=0, ry=0.0, rx=0.0, rz=0.0, s=1.0, back=True):
        """a flat outline (x, y; anticlockwise) t thick, its front face at z = +t/2"""
        from mathutils.geometry import tessellate_polygon
        P = np.array(pts, float) * s
        if 0.5 * np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1]) < 0:
            P = P[::-1]
        n = len(P)
        tri = [tuple(t_) for t_ in tessellate_polygon([[(q[0], q[1], 0) for q in P]])]
        fix = []
        for a, b, c in tri:
            u, v = P[b] - P[a], P[c] - P[a]
            fix.append((a, b, c) if u[0] * v[1] - u[1] * v[0] > 0 else (a, c, b))
        V = [(q[0], q[1], t / 2) for q in P]; N = [(0, 0, 1)] * n; T = list(fix)
        if back:
            V += [(q[0], q[1], -t / 2) for q in P]; N += [(0, 0, -1)] * n; T += [(a + n, c + n, b + n) for a, b, c in fix]
        for i in range(n):
            a, b = P[i], P[(i + 1) % n]
            d = b - a; L = max(np.hypot(*d), 1e-9); m = (d[1] / L, -d[0] / L, 0)
            k = len(V)
            V += [(a[0], a[1], -t / 2), (b[0], b[1], -t / 2), (b[0], b[1], t / 2), (a[0], a[1], t / 2)]; N += [m] * 4; T += [(k, k + 1, k + 2), (k, k + 2, k + 3)]
        self.add(V, N, T, mat, at(x, y, z, ry, rx, rz))

    def sheet(self, mat, w, h, step, x=0, y=0, z=0, ry=0.0, rx=0.0):
        """a flat panel cut into squares of about step, for the light"""
        a, b = max(1, round(w / step)), max(1, round(h / step))
        V = [(-w / 2 + w * i / a, -h / 2 + h * j / b, 0) for i in range(a + 1) for j in range(b + 1)]
        q = lambda i, j: i * (b + 1) + j
        T = []
        for i in range(a):
            for j in range(b):
                T += [(q(i, j), q(i + 1, j), q(i + 1, j + 1)), (q(i, j), q(i + 1, j + 1), q(i, j + 1))]
        self.add(V, [(0, 0, 1)] * len(V), T, mat, at(x, y, z, ry, rx))

    def arrays(self):
        return (np.concatenate(self.v), np.concatenate(self.n), np.concatenate(self.c), np.concatenate(self.pm), np.concatenate(self.tri), np.array(self.grp))


# ------------------------------------------------------------------ Blender: seeing it, dropping what nobody can see, lighting it
def B3(v):
    """the game's axes to Blender's"""
    v = np.asarray(v, float)
    return np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.render.threads_mode = "FIXED"; sc.render.threads = 4
    sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 5; sc.cycles.glossy_bounces = 3
    sc.cycles.sample_clamp_indirect = 8
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
    return sc


def material(name, power, glossy):
    """reads the corners' colour, roughness and metal; power: watts for the corners that glow"""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    col = nt.nodes.new("ShaderNodeVertexColor"); col.layer_name = "col"
    if power:
        e = nt.nodes.new("ShaderNodeEmission"); g = nt.nodes.new("ShaderNodeVertexColor"); g.layer_name = "glow"
        nt.links.new(g.outputs[0], e.inputs[0]); e.inputs[1].default_value = power
        nt.links.new(e.outputs[0], out.inputs[0])
    elif glossy:
        b = nt.nodes.new("ShaderNodeBsdfPrincipled"); q = nt.nodes.new("ShaderNodeVertexColor"); q.layer_name = "pm"
        s = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(q.outputs[0], s.inputs[0]); nt.links.new(col.outputs[0], b.inputs["Base Color"])
        nt.links.new(s.outputs[0], b.inputs["Roughness"]); nt.links.new(s.outputs[1], b.inputs["Metallic"])
        nt.links.new(b.outputs[0], out.inputs[0])
    else:
        b = nt.nodes.new("ShaderNodeBsdfDiffuse"); nt.links.new(col.outputs[0], b.inputs[0]); nt.links.new(b.outputs[0], out.inputs[0])
    return m


def mesh(name, A, sel, mats):
    """A: arrays with a power per corner; sel: which triangles. Corners are kept in order (idx: which of A's corners they are)"""
    v, n, c, pm, tri, power, glow = A["v"], A["n"], A["c"], A["pm"], A["tri"][sel], A["power"], A["glow"]
    idx, inv = np.unique(tri.ravel(), return_inverse=True)
    me = bpy.data.meshes.new(name)
    me.from_pydata(B3(v[idx]).tolist(), [], inv.reshape(-1, 3).tolist())
    for key, val in (("col", c), ("glow", glow), ("pm", np.concatenate([pm[:, :2], pm[:, :1] * 0], 1)), ("light", c * 0)):
        a = me.color_attributes.new(key, "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", np.concatenate([val[idx], np.ones((len(idx), 1))], 1).astype(np.float32).ravel())
    keys = list(mats)
    for k in keys:
        me.materials.append(mats[k])
    me.polygons.foreach_set("material_index", np.array([keys.index(p) for p in power[tri[:, 0]]], np.int32))
    me.polygons.foreach_set("use_smooth", np.ones(len(tri), bool))
    me.update()
    me.normals_split_custom_set_from_vertices(B3(n[idx]).tolist())
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    return ob, idx


def visible(A, base, own, eyes):
    """which of the triangles `own` can be seen from any of the eye points, with `base` (and themselves) in the way"""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    v, tri = A["v"], A["tri"]
    allt = np.concatenate([own, base[~np.isin(base, own)]])
    T = tri[allt]
    tree = BVHTree.FromPolygons([tuple(p) for p in v], [tuple(t) for t in T], all_triangles=True)
    P = v[tri[own]]
    fn = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12)
    cen = P.mean(1)
    pts = [cen] + [cen * 0.12 + P[:, k] * 0.88 for k in range(3)] + [cen * 0.12 + (P[:, k] + P[:, k - 1]) * 0.44 for k in range(3)] + [(cen + P[:, k]) / 2 for k in range(3)]
    out = np.zeros(len(own), bool)
    d = np.einsum("ik,jk->ij", fn, eyes) - np.einsum("ik,ik->i", fn, cen)[:, None]       # how far in front of the face each eye is
    ray = tree.ray_cast
    for i in range(len(own)):
        js = np.nonzero(d[i] > 0.02)[0]
        n = fn[i] * 0.004
        for p in pts:
            o = p[i] + n
            for j in js:
                q = eyes[j] - o; L = math.sqrt(q @ q)
                if ray(Vector(o), Vector(q / L), L)[0] is None:
                    out[i] = True; break
            if out[i]:
                break
    # a sliver no ray happened to hit leaves a dotted gap: keep what faces an eye and shares an edge with something seen
    e = np.sort(np.stack([T[:len(own)][:, [k, (k + 1) % 3]] for k in range(3)], 1), 2); key = e[:, :, 0].astype(np.int64) * len(v) + e[:, :, 1]
    return out | (np.isin(key, key[out]).any(1) & (d > 0.02).any(1))


def block_tile(path, size=512):
    """painted concrete block, two blocks by four courses: red and green its slopes, blue its shade (mortar lines, pits, roller marks)"""
    from PIL import Image
    r = np.random.default_rng(8)
    y, x = np.mgrid[0:size, 0:size] / size

    def noise(cells):
        g = r.random((cells, cells)); fy, fx = y * cells, x * cells
        i, j = fy.astype(int), fx.astype(int); a, b = fy - i, fx - j
        a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b); q = lambda m, n: g[m % cells, n % cells]
        return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b

    row = np.floor(y * 4); u = (x * 2 + 0.5 * (row % 2)) % 1; v = (y * 4) % 1
    d = np.minimum(np.minimum(u, 1 - u) * 2, np.minimum(v, 1 - v))                # how far from the nearest joint, in courses
    face = np.clip((d - 0.012) / 0.05, 0, 1); face = face * face * (3 - 2 * face)
    pits = np.clip((noise(128) * 0.6 + noise(256) * 0.4 - 0.66) * 6, 0, 1)
    h = face * 1.0 + (noise(64) - 0.5) * 0.16 + (noise(180) - 0.5) * 0.14 - pits * 0.22 * face
    gx, gy = np.roll(h, -1, 1) - np.roll(h, 1, 1), np.roll(h, -1, 0) - np.roll(h, 1, 0)
    k = 1.5
    nx, ny = -gx * k, gy * k                                                     # rows run down the picture, the wall's y runs up
    block = r.random(8)[(row * 2 + np.floor((x * 2 + 0.5 * (row % 2)) % 2)).astype(int)]
    shade_ = 0.74 * (0.62 + 0.38 * face) * (0.95 + 0.1 * block) * (0.93 + 0.14 * noise(12)) * (1 - 0.25 * pits)
    im = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, shade_], -1)
    Image.fromarray(np.uint8(np.clip(im, 0, 1) * 255 + 0.5)).save(path, quality=88, subsampling=0)
