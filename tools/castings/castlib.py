"""Shared kit for the engine's castings: rounded solids in, one small .glb per family out. docs/CASTINGS.md is the guide.

A casting is written as a distance function: f(x, y, z) is negative inside the metal, zero on the skin, positive outside.
Solids melt into each other with a chosen fillet (the k in union / cut), which is what makes a part look poured rather
than stacked from boxes. Each part is sampled on a grid, skinned, thinned to a triangle budget in Blender, given smooth
normals and a baked shade (how boxed-in each spot is), and packed small: 12 bytes a corner.

  python3.11 -m pip install bpy scikit-image          # Blender as a Python module; it needs Python 3.11
  python3.11 tools/castings/<family>.py [part ...]    # writes models/cast-<family>.glb

Units: 1 = the bore. Axes are the game's (x along the crank, front = +x; y up; z out). A part is modelled on one reference engine
and carries guides: positions along each axis that the game moves to where the player's engine has them, stretching only
what lies between (castFit in src/vis/castings.js). Keep round things (plugs, bosses, bores) between two guides that keep their
spacing and they stay round on every engine.
"""
import json, math, os, struct, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")


# ------------------------------------------------------------------------------------------------ solids
def box(x, y, z, c, h, r=0.03):
    """Rounded box: centre c, half sizes h, edge radius r."""
    r = min(r, min(h) * 0.98)
    qx, qy, qz = abs(x - c[0]) - (h[0] - r), abs(y - c[1]) - (h[1] - r), abs(z - c[2]) - (h[2] - r)
    return (np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2 + np.maximum(qz, 0) ** 2)
            + np.minimum(np.maximum(qx, np.maximum(qy, qz)), 0) - r)


def span(x, y, z, x0, x1, y0, y1, z0, z1, r=0.03):
    """The same box by its limits."""
    return box(x, y, z, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), ((x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2), r)


def cyl(x, y, z, axis, c, rad, a0, a1, r=0.02):
    """Cylinder along axis 'x', 'y' or 'z' from a0 to a1; c = its centre in the other two (in x, y, z order)."""
    a, u, v = (x, y, z) if axis == "x" else (y, x, z) if axis == "y" else (z, x, y)
    d = np.sqrt((u - c[0]) ** 2 + (v - c[1]) ** 2)
    return _slab(d - rad, a, a0, a1, r)


def _slab(d2, a, a0, a1, r):
    q1, q2 = d2 + r, abs(a - (a0 + a1) / 2) - (a1 - a0) / 2 + r
    return np.sqrt(np.maximum(q1, 0) ** 2 + np.maximum(q2, 0) ** 2) + np.minimum(np.maximum(q1, q2), 0) - r


def poly(u, v, pts):
    """Signed distance to a closed 2D outline (either winding)."""
    d = np.full(np.broadcast(u, v).shape, 1e9, np.float32)
    s = np.ones_like(d)
    n = len(pts)
    for i in range(n):
        (ax, ay), (bx, by) = pts[i], pts[i - 1]
        ex, ey, wx, wy = bx - ax, by - ay, u - ax, v - ay
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1)
        d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
        a, b, c = v >= ay, v < by, ex * wy > ey * wx
        s = np.where((a & b & c) | (~a & ~b & ~c), -s, s)
    return s * np.sqrt(d)


def extrude(d2, a, a0, a1, r=0.03):
    """A 2D distance pushed along an axis from a0 to a1, all its edges rounded by r (the outline's own corners too)."""
    return _slab(d2, a, a0, a1, r)


def face(d2, a, a1, r):
    """The same with only one end: a long section closed at a1, its rim rounded by r."""
    return _slab(d2, a, -9, a1, r)


def capsule(x, y, z, p, q, r0, r1=None):
    """Round bar from p to q, tapering from r0 to r1."""
    r1 = r0 if r1 is None else r1
    d = [q[i] - p[i] for i in range(3)]
    t = np.clip(((x - p[0]) * d[0] + (y - p[1]) * d[1] + (z - p[2]) * d[2]) / sum(i * i for i in d), 0, 1)
    return np.sqrt((x - p[0] - d[0] * t) ** 2 + (y - p[1] - d[1] * t) ** 2 + (z - p[2] - d[2] * t) ** 2) - (r0 + (r1 - r0) * t)


def union(*ds, k=0.03):
    """Join, with a fillet of about k where they meet."""
    o = ds[0]
    for d in ds[1:]:
        if k <= 0:
            o = np.minimum(o, d)
        else:
            h = np.maximum(k - abs(o - d), 0) / k
            o = np.minimum(o, d) - h * h * k * 0.25
    return o


def cut(a, *ds, k=0.02):
    """Take ds out of a, the rim eased by about k."""
    for d in ds:
        a = -union(-a, d, k=k)
    return a


# ------------------------------------------------------------------------------------------------ parts
def both(hw):
    """a part's hardware list, and the same on the other side of z"""
    return hw + [[h[0], h[1], h[2], -h[3]] + h[4:] for h in hw]


class Part:
    """f: the solid. lim: (x0, x1, y0, y1, z0, z1), the sampled block; where it cuts the metal the skin is left open (faces nobody sees).
    guides: {"x": [...], "y": [...], "z": [...]} (leave an axis out and it just scales with the bore).
    tris: its triangle budget. mat: a key of the game's material table, or a word the placing code swaps (BLOCK, HEAD).
    hw: hardware that goes with it, [type, x, y, z, "+y", size]: type as Builder.hw's (hex, stud ...), the way it points, its width.
    seam: the x positions (ends of lim) where another slice or end carries on. The outline there is thinned the same way on both sides and
      locked, and the two overlap by a hair, so no crack shows. Parts that meet must share lim's y and z, cell, and the solid at the seam.
    near: other metal round it, only for the baked shade."""
    def __init__(self, name, f, lim, tris, mat="BLOCK", guides=None, hw=(), cell=0.014, near=None, seam=()):
        self.__dict__.update(name=name, f=f, lim=lim, tris=tris, mat=mat, guides=guides or {}, hw=list(hw), cell=cell, near=near, seam=tuple(seam))


def _skin(p):
    from skimage.measure import marching_cubes
    x0, x1, y0, y1, z0, z1 = p.lim
    ax = [np.linspace(a, b, max(4, int(round((b - a) / p.cell)) + 1), dtype=np.float32) for a, b in ((x0, x1), (y0, y1), (z0, z1))]
    X, Y, Z = np.meshgrid(*ax, indexing="ij")
    V = p.f(X, Y, Z)
    v, f, _, _ = marching_cubes(V, 0.0, spacing=tuple(float(a[1] - a[0]) for a in ax))
    v, w = np.unique(np.round(v + np.array([x0, y0, z0]), 5), axis=0, return_inverse=True)      # weld: a flat lying on a grid plane comes out as a heap of zero-size faces
    f = w.reshape(-1)[f]
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    c = v[f].mean(1)
    if (n * _grad(p.f, c)).sum(1).mean() < 0:
        f = f[:, ::-1]
    return v, f


def _grad(f, p, e=0.004):
    p = p.astype(np.float32)
    g = np.stack([f(*(p + d).T) - f(*(p - d).T) for d in np.eye(3, dtype=np.float32) * e], 1)
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)


def _seams(p, v, f):
    """Thin each seam's outline to the few points it needs (a fixed rule on the same section, so the part on the other side comes out
    the same) and return which points must then stay put."""
    lock, to = np.zeros(len(v), bool), np.arange(len(v))
    e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1)
    for sx in p.seam:
        on = abs(v[:, 0] - sx) < 2e-5
        se = e[on[e].all(1)]
        se, n = np.unique(se, axis=0, return_counts=True)
        nb = {}
        for a, b in se[n == 1]:
            nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
        left = set(nb)
        while left:
            ends = [q for q in left if len(nb[q]) == 1] or list(left)
            c = min(ends, key=lambda q: (round(v[q][1], 4), round(v[q][2], 4)))
            line = [c]; left.discard(c)
            while True:
                nx = sorted((q for q in nb[line[-1]] if q in left), key=lambda q: (round(v[q][1], 4), round(v[q][2], 4)))
                if not nx:
                    break
                line.append(nx[0]); left.discard(nx[0])
            pt, keep, todo = v[line][:, 1:], {0, len(line) - 1}, [(0, len(line) - 1)]
            while todo:
                a, b = todo.pop()
                if b - a < 2:
                    continue
                d = pt[b] - pt[a]; l = np.linalg.norm(d)
                w = pt[a + 1:b] - pt[a]
                h = abs(w[:, 0] * d[1] - w[:, 1] * d[0]) / l if l > 1e-6 else np.linalg.norm(w, axis=1)
                m = int(h.argmax())
                if h[m] > 0.0035:
                    keep.add(a + 1 + m); todo += [(a, a + 1 + m), (a + 1 + m, b)]
            keep = np.array(sorted(keep))
            for i, q in enumerate(line):
                to[q] = line[keep[abs(keep - i).argmin()]]
            lock[[line[k] for k in keep]] = True
    f = to[f]
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    return f, lock


def _thin(v, f, target, lock):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    me = bpy.data.meshes.new("m")
    me.from_pydata(v.tolist(), [], f.tolist())
    o = bpy.data.objects.new("m", me)
    bpy.context.collection.objects.link(o)
    m = o.modifiers.new("d", "DECIMATE")
    m.ratio = min(1.0, target / len(f))
    m.use_collapse_triangulate = True
    if lock.any():
        o.vertex_groups.new(name="free").add(np.where(~lock)[0].tolist(), 1.0, "REPLACE")
        m.vertex_group, m.vertex_group_factor = "free", 1000
    ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    ev.calc_loop_triangles()
    nv = np.empty(len(ev.vertices) * 3); ev.vertices.foreach_get("co", nv)
    nf = np.empty(len(ev.loop_triangles) * 3, int); ev.loop_triangles.foreach_get("vertices", nf)
    return nv.reshape(-1, 3), nf.reshape(-1, 3)


def _normals(p, v, f, angle=52):
    """One normal a corner: the area-weighted mean of the faces round the point that turn less than angle from this one, so flats
    shade flat and fillets shade round."""
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    u = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    at = [[] for _ in range(len(v))]
    for i, t in enumerate(f):
        for q in t:
            at[q].append(i)
    out, ca = np.empty((len(f), 3, 3)), math.cos(math.radians(angle))
    sm = np.zeros(len(v), bool)
    for sx in p.seam:
        sm |= abs(v[:, 0] - sx) < 1e-4
    g = np.zeros_like(v)
    if sm.any():
        g[sm] = _grad(p.f, v[sm])                                   # on a seam both sides take the solid's own slope
    for i, t in enumerate(f):
        for j, q in enumerate(t):
            if sm[q] and g[q] @ u[i] > ca:
                out[i, j] = g[q]
                continue
            a = np.array(at[q])
            s = n[a[u[a] @ u[i] > ca]].sum(0)
            l = np.linalg.norm(s)
            out[i, j] = s / l if l > 1e-12 else u[i]
    return _share(out, f, sm)


def _share(cn, f, seam, angle=20):
    """Corners of one point whose normals nearly agree take the same one, so the point is stored once and not once a face (seam points already do)."""
    at, ca = {}, math.cos(math.radians(angle))
    for i, t in enumerate(f):
        for j, q in enumerate(t):
            if not seam[q]:
                at.setdefault(q, []).append((i, j))
    for c in at.values():
        left = c
        while left:
            n = cn[left[0]]
            near = [k for k in left if cn[k] @ n > ca]
            m = sum(cn[k] for k in near)
            m = m / np.linalg.norm(m)
            left = [k for k in left if k not in near]
            for k in near:
                cn[k] = m
    return cn


def _shade(p, v, n):
    """0 = open, 1 = boxed in: how much nearer the metal is than it would be off an open flat, over a few steps out."""
    f = (lambda x, y, z: np.minimum(p.f(x, y, z), p.near(x, y, z))) if p.near else p.f
    o = 0
    for h, w in ((0.03, 0.30), (0.07, 0.30), (0.14, 0.25), (0.26, 0.15)):
        d = f(*(v + n * h).astype(np.float32).T)
        o = o + w * np.clip(1 - d / h, 0, 1)
    return np.clip(o * 1.25, 0, 1)


def bake(p):
    v, f = _skin(p)
    dense = len(f)
    f, lock = _seams(p, v, f)
    v, f = _thin(v, f, p.tris, lock)
    cn = _normals(p, v, f)
    for sx in p.seam:
        v[abs(v[:, 0] - sx) < 1e-4, 0] += 0.004 if sx > (p.lim[0] + p.lim[1]) / 2 else -0.004
    pos, nor = v[f].reshape(-1, 3), cn.reshape(-1, 3)
    ao = _shade(p, pos, nor)
    return p.name, pos, nor, ao, dense


# ------------------------------------------------------------------------------------------------ file
ROW = np.dtype([("p", "<i2", 3), ("a", "u1"), ("_", "u1"), ("n", "i1", 3), ("__", "u1")])      # one corner: position, shade, normal


def pack(parts, baked, path):
    """A plain glTF binary: positions as 16-bit, normals and shade as 8-bit, one node a part (<part>__<material>) with its guides and hardware in extras."""
    buf, views, accs, meshes, nodes = bytearray(), [], [], [], []
    total = 0
    for p, (_, pos, nor, ao, _) in zip(parts, baked):
        s = float(np.abs(pos).max())
        row = np.zeros(len(pos), dtype=ROW)
        row["p"] = np.round(pos / s * 32767); row["a"] = np.round(ao * 255); row["n"] = np.round(nor * 127)
        uq, ix = np.unique(row, return_inverse=True)
        ix = ix.reshape(-1).astype("<u2")
        assert len(uq) < 65536
        t = ix.reshape(-1, 3)
        ix = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])].reshape(-1)
        total += len(ix) // 3
        a = len(accs)
        views += [{"buffer": 0, "byteOffset": len(buf), "byteLength": uq.nbytes, "byteStride": 12, "target": 34962}]
        buf += uq.tobytes()
        views += [{"buffer": 0, "byteOffset": len(buf), "byteLength": ix.nbytes, "target": 34963}]
        buf += ix.tobytes()
        buf += b"\0" * (-len(buf) % 4)
        vw = len(views) - 2
        accs += [{"bufferView": vw, "byteOffset": 0, "componentType": 5122, "normalized": True, "count": len(uq), "type": "VEC3",
                  "min": uq["p"].min(0).tolist(), "max": uq["p"].max(0).tolist()},
                 {"bufferView": vw, "byteOffset": 8, "componentType": 5120, "normalized": True, "count": len(uq), "type": "VEC3"},
                 {"bufferView": vw, "byteOffset": 6, "componentType": 5121, "normalized": True, "count": len(uq), "type": "SCALAR"},
                 {"bufferView": vw + 1, "componentType": 5123, "count": len(ix), "type": "SCALAR"}]
        meshes.append({"primitives": [{"attributes": {"POSITION": a, "NORMAL": a + 1, "_SHADE": a + 2}, "indices": a + 3}]})
        nodes.append({"mesh": len(meshes) - 1, "name": p.name + "__" + p.mat, "scale": [s, s, s], "extras": {"name": p.name + "__" + p.mat, "g": p.guides, "hw": p.hw}})
    j = json.dumps({"asset": {"version": "2.0", "generator": "PEW tools/castings"}, "extensionsUsed": ["KHR_mesh_quantization"],
                    "extensionsRequired": ["KHR_mesh_quantization"], "scene": 0, "scenes": [{"nodes": list(range(len(nodes)))}], "nodes": nodes,
                    "meshes": meshes, "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}, separators=(",", ":")).encode()
    j += b" " * (-len(j) % 4)
    with open(path, "wb") as fh:
        fh.write(struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(buf)) + struct.pack("<II", len(j), 0x4E4F534A) + j
                 + struct.pack("<II", len(buf), 0x004E4942) + bytes(buf))
    print("wrote", os.path.relpath(path, ROOT), os.path.getsize(path), "bytes,", len(parts), "parts,", total, "triangles")


def build(family, parts):
    """Bake every part and write the family's file. Names on the command line: only print those parts' numbers."""
    want = sys.argv[1:]
    todo = [p for p in parts if not want or p.name in want]
    with ProcessPoolExecutor(min(4, os.cpu_count() or 1)) as ex:
        done = list(ex.map(bake, todo))
    for b in done:
        print("  %-12s %7d dense -> %5d triangles" % (b[0], b[4], len(b[1]) // 3))
    if not want:
        pack(parts, done, os.path.join(ROOT, "models", "cast-" + family + ".glb"))
