"""Build the 3D people for PEW's events on Full and Ultra:

    python3.11 tools/blender/people-models.py [folk] [crew]

- models/folk.glb: the salt flats' walkers, pit people and spectators. Four MakeHuman people
  (the same four as the crowd picture, tools/blender/crowd-atlas.py) in three poses each:
  standing, hands on hips and sitting. No textures: each vertex carries how much of it is
  shirt, skin, trousers and hair (COLOR_0 = R shirt, G skin, B trousers and shoes, A hair;
  all four at zero is the ball cap), so the game paints every one its own colours from an
  instance attribute and can leave the cap off. About 1,800 triangles a person.
- models/pit-crew.glb: the two race-night pit crew (one kneeling at the rear tyre with a
  gauge, one leaning into the engine bay), skinned to three bones so the game can sway the
  upper body, with one baked colour texture each.

Run tools/blender/people-setup.py once first. The files are written straight as quantized
glTF (KHR_mesh_quantization, which three.js r128 reads): 16-bit positions, 8-bit normals.
"""
from __future__ import annotations

import importlib.util
import json
import math
import struct
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bpy  # noqa: E402
import bmesh  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Vector  # noqa: E402
import people_lib as L  # noqa: E402

_spec = importlib.util.spec_from_file_location("crowd_atlas", HERE / "crowd-atlas.py")
CA = importlib.util.module_from_spec(_spec)
sys.argv = [sys.argv[0]] + ["--", "/tmp/pew-people-unused"] + [a for a in sys.argv[1:] if a != "--"]
_spec.loader.exec_module(CA)

ROOT = HERE.parent.parent
MODELS = ROOT / "models"
REGION_RGBA = {"top": (1, 0, 0, 0), "skin": (0, 1, 0, 0), "bottom": (0, 0, 1, 0), "hair": (0, 0, 0, 1), "cap": (0, 0, 0, 0)}
FOLK_POSES = {"stand": 2, "hips": 5, "sit": 0}   # index into crowd-atlas POSES
FOLK_TRIS = 1800


# --- a small glTF writer: meshes with quantized attributes, optional skin and texture -------------
class Glb:
    def __init__(self):
        self.g = {"asset": {"version": "2.0", "generator": "PEW tools/blender/people-models.py"},
                  "scene": 0, "scenes": [{"nodes": []}], "nodes": [], "meshes": [], "accessors": [],
                  "bufferViews": [], "extensionsUsed": ["KHR_mesh_quantization"],
                  "extensionsRequired": ["KHR_mesh_quantization"]}
        self.blob = bytearray()

    def view(self, data: bytes, target=None):
        while len(self.blob) % 4:
            self.blob.append(0)
        v = {"buffer": 0, "byteOffset": len(self.blob), "byteLength": len(data)}
        if target:
            v["target"] = target
        self.blob.extend(data)
        self.g["bufferViews"].append(v)
        return len(self.g["bufferViews"]) - 1

    def acc(self, arr, ctype, typ, target=None, normalized=False, minmax=False):
        a = {"bufferView": self.view(np.ascontiguousarray(arr).tobytes(), target), "componentType": ctype,
             "count": int(arr.shape[0]), "type": typ}
        if normalized:
            a["normalized"] = True
        if minmax:
            a["min"] = arr.min(0).tolist()
            a["max"] = arr.max(0).tolist()
        self.g["accessors"].append(a)
        return len(self.g["accessors"]) - 1

    def prim(self, P, N, I, color=None, uv=None, joints=None, weights=None, material=None, quant=True):
        """One primitive. P, N in three.js axes (y up). With quant, positions are 16-bit and the returned
        (ctr, half) must go on the node; a skinned mesh keeps float positions (glTF ignores its node transform)."""
        att = {}
        dq = None
        if quant:
            lo, hi = P.min(0), P.max(0)
            ctr, half = (lo + hi) / 2, np.maximum((hi - lo) / 2, 1e-6)
            Pq = np.clip(np.round((P - ctr) / half * 32767), -32767, 32767).astype(np.int16)
            att["POSITION"] = self.acc(Pq, 5122, "VEC3", 34962, True, True)
            Ns = N * half
            Ns /= np.maximum(np.linalg.norm(Ns, axis=1, keepdims=True), 1e-12)
            dq = (ctr, half)
        else:
            att["POSITION"] = self.acc(P.astype(np.float32), 5126, "VEC3", 34962, False, True)
            Ns = N
        att["NORMAL"] = self.acc(np.round(Ns * 127).astype(np.int8), 5120, "VEC3", 34962, True)
        if color is not None:
            att["COLOR_0"] = self.acc(np.round(np.clip(color, 0, 1) * 255).astype(np.uint8), 5121, "VEC4", 34962, True)
        if uv is not None:
            att["TEXCOORD_0"] = self.acc(np.round(np.clip(uv, 0, 1) * 65535).astype(np.uint16), 5123, "VEC2", 34962, True)
        if joints is not None:
            att["JOINTS_0"] = self.acc(joints.astype(np.uint8), 5121, "VEC4", 34962)
            att["WEIGHTS_0"] = self.acc(np.round(weights * 255).astype(np.uint8), 5121, "VEC4", 34962, True)
        big = I.max() >= 65535
        pr = {"attributes": att, "indices": self.acc(I.astype(np.uint32 if big else np.uint16).ravel(), 5125 if big else 5123, "SCALAR", 34963)}
        if material is not None:
            pr["material"] = material
        return pr, dq

    def node(self, name, prims, dq=None, extras=None, parent=None):
        self.g["meshes"].append({"name": name, "primitives": prims})
        node = {"name": name, "mesh": len(self.g["meshes"]) - 1}
        if dq:
            node["translation"] = dq[0].tolist(); node["scale"] = dq[1].tolist()
        if extras:
            node["extras"] = extras
        self.g["nodes"].append(node)
        ni = len(self.g["nodes"]) - 1
        if parent is None:
            self.g["scenes"][0]["nodes"].append(ni)
        else:
            self.g["nodes"][parent].setdefault("children", []).append(ni)
        return ni

    def mesh(self, name, P, N, I, extras=None, **kw):
        pr, dq = self.prim(P, N, I, **kw)
        return self.node(name, [pr], dq, extras)

    def write(self, path: Path):
        while len(self.blob) % 4:
            self.blob.append(0)
        self.g["buffers"] = [{"byteLength": len(self.blob)}]
        js = json.dumps(self.g, separators=(",", ":")).encode()
        js += b" " * ((4 - len(js) % 4) % 4)
        out = struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(self.blob))
        out += struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(self.blob), 0x004E4942) + bytes(self.blob)
        path.write_bytes(out)
        L.log("wrote", path.name, len(out), "bytes")


def to_three(v):
    """Blender (x, y, z), z up, the person facing -y  ->  three.js (x, y, z), y up, facing +z."""
    return np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)


def bake_object(o, region, cap=False):
    """The object as posed (modifiers applied) in world space, with its region on every vertex."""
    dg = bpy.context.evaluated_depsgraph_get()
    e = o.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(e, preserve_all_data_layers=False, depsgraph=dg)
    me.transform(o.matrix_world)
    n = bpy.data.objects.new(o.name + "_baked", me)
    bpy.context.scene.collection.objects.link(n)
    ca = me.color_attributes.new("reg", "FLOAT_COLOR", "POINT")
    rgba = REGION_RGBA["cap" if cap else region]
    for d in ca.data:
        d.color = rgba
    return n


def folk_parts(regions, cap):
    keep = []
    for o, r in regions.items():
        if o.hide_render or o.type != "MESH":
            continue
        path = o.get("mh_asset", "")
        if "eyebrow" in path or "eyelash" in path:
            continue   # thin cards: at this size a painted brow is a skin-coloured flap
        keep.append(bake_object(o, r, cap=(o is cap)))
    return keep


def join_decimate(objs, tris):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    j = bpy.context.active_object
    bm = bmesh.new()
    bm.from_mesh(j.data)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
    bm.to_mesh(j.data)
    bm.free()
    now = len(j.data.polygons)
    if now > tris:
        mod = j.modifiers.new("dec", "DECIMATE")
        mod.ratio = tris / now
        mod.use_collapse_triangulate = True
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return j


def mesh_arrays(o):
    me = o.data
    me.calc_loop_triangles()
    P = np.array([v.co[:] for v in me.vertices], np.float64)
    tris = np.array([t.vertices[:] for t in me.loop_triangles], np.int64)
    # smooth normals per vertex (area weighted)
    N = np.zeros_like(P)
    a, b, c = P[tris[:, 0]], P[tris[:, 1]], P[tris[:, 2]]
    fn = np.cross(b - a, c - a)
    for k in range(3):
        np.add.at(N, tris[:, k], fn)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    ca = me.color_attributes["reg"]
    C = np.array([d.color[:] for d in ca.data], np.float64)
    return P, N, tris, C


def build_folk():
    G = Glb()
    for bid, spec in CA.BODIES.items():
        for pname, pi in FOLK_POSES.items():
            rig, regions = L.make_person(spec)
            body = next(o for o, r in regions.items() if r == "skin" and o.parent == rig and "mh_asset" not in o)
            for o, r in list(regions.items()):
                if r == "top":
                    L.drop_inside(body, o)   # low-poly skin pokes through a shirt once posed and decimated
            L.rest(rig)
            kind, fn = CA.POSES[pi]
            fn(rig)
            cap = CA.add_cap(rig, body)
            regions[cap] = "hair"
            parts = folk_parts(regions, cap)
            j = join_decimate(parts, FOLK_TRIS)
            P, N, T, C = mesh_arrays(j)
            low = P[:, 2].min()
            P[:, 2] -= low   # feet (or, sitting, the lowest shoe) on the ground
            extras = {"pose": pname}
            if pname == "sit":
                # the seat: the lowest point of the trousers under the hips
                bt = (C[:, 2] > 0.5) & (np.abs(P[:, 1]) < 0.12)
                extras["seat"] = round(float(np.percentile(P[bt, 2], 2)) if bt.any() else 0.45, 3)
            G.mesh(f"{bid}_{pname}", to_three(P), to_three(N), T, color=C, extras=extras)
            L.log("folk", bid, pname, len(T), "tris", extras)
    G.write(MODELS / "folk.glb")


# --- the pit crew ------------------------------------------------------------------------------
CREW_SPEC = {"gender": 1.0, "age": 0.5, "weight": 0.6, "muscle": 0.6, "height": 0.5,
             "race": {"african": 0.1, "asian": 0.1, "caucasian": 0.8}, "skin": "young_caucasian_male",
             "hair": "short02", "hairColour": "#2a1d14",
             "clothes": [["polo", "top"], ["cargo_pants", "bottom"], ["boots_m", "bottom"]]}
SPINE_BONES = ("spine_01", "spine_02", "spine_03", "neck_01", "head", "clavicle", "upperarm", "lowerarm", "hand",
               "thumb", "index", "middle", "ring", "pinky")
CREW_TEX = 1024


def kneel(rig):
    """On one knee at the rear tyre: left foot planted, right knee down, a gauge in the right hand."""
    L.aim(rig, "thigh_l", (0.06, -1, 0.1)); L.aim(rig, "calf_l", (0.0, 0.08, -1)); L.aim(rig, "foot_l", (0.0, -1, -0.15))
    L.aim(rig, "thigh_r", (-0.04, 0.05, -1)); L.aim(rig, "calf_r", (-0.02, 1, -0.06)); L.aim(rig, "foot_r", (0, 0.35, -1))
    L.turn(rig, "spine_01", (1, 0, 0), 0.16); L.turn(rig, "spine_02", (1, 0, 0), 0.06)
    L.turn(rig, "neck_01", (1, 0, 0), 0.12)
    L.aim(rig, "upperarm_l", (0.18, -0.55, -0.82)); L.aim(rig, "lowerarm_l", (-0.25, -0.95, 0.12))
    L.aim(rig, "upperarm_r", (-0.2, -0.6, -0.78)); L.aim(rig, "lowerarm_r", (0.3, -0.92, 0.18))


def lean(rig):
    """Bent over into the engine bay, hands on the edge of the bay."""
    for s in "lr":
        x = 0.07 if s == "l" else -0.07
        L.aim(rig, f"thigh_{s}", (x, 0.04, -1)); L.aim(rig, f"calf_{s}", (x * 0.3, 0.03, -1))
    L.turn(rig, "spine_01", (1, 0, 0), 0.32); L.turn(rig, "spine_02", (1, 0, 0), 0.16); L.turn(rig, "spine_03", (1, 0, 0), 0.1)
    L.turn(rig, "neck_01", (1, 0, 0), 0.15)
    L.aim(rig, "upperarm_l", (0.2, -0.55, -0.8)); L.aim(rig, "lowerarm_l", (0.02, -0.55, -0.83))
    L.aim(rig, "upperarm_r", (-0.2, -0.55, -0.8)); L.aim(rig, "lowerarm_r", (-0.02, -0.55, -0.83))


CREW = [("crew_kneel", kneel, "#e5562b", "#22262c", True), ("crew_lean", lean, "#2a2e35", "#e5562b", False)]


def tint_material(m, rgb):
    """Shirt colour: the texture's brightness times the team colour."""
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    link = bsdf.inputs["Base Color"].links[0]
    src = link.from_socket
    nt.links.remove(link)
    bw = nt.nodes.new("ShaderNodeRGBToBW")
    nt.links.new(src, bw.inputs[0])
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0
    nt.links.new(bw.outputs[0], mix.inputs[6]); mix.inputs[7].default_value = (*[min(1, c * 1.5) for c in rgb], 1)
    nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])


def flat_material(name, rgb, rough=0.6, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    return m


def add_gauge(rig):
    """A dial tyre gauge in the right hand: a pale dial and a short hose."""
    bpy.context.view_layer.update()
    pb = rig.pose.bones["hand_r"]
    p = rig.matrix_world @ pb.tail
    d = (rig.matrix_world @ pb.tail - rig.matrix_world @ pb.head).normalized()
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.036, depth=0.022, location=p + d * 0.03)
    dial = bpy.context.active_object
    dial.rotation_euler = (math.radians(70), 0, 0)
    dial.data.materials.append(flat_material("gauge", (0.75, 0.74, 0.68), 0.4))
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.006, depth=0.16, location=p + d * 0.1 + Vector((0, 0, -0.03)))
    hose = bpy.context.active_object
    hose.rotation_euler = (math.radians(100), 0, 0)
    hose.data.materials.append(flat_material("hose", (0.05, 0.05, 0.05), 0.7))
    return [dial, hose]


def bake_keep(o, w, rig=None):
    """The posed object in world space with its materials and UVs, and a 'spine' vertex group: w is a fixed
    weight, or None to read it from the object's own bone weights (on the evaluated mesh, since MakeHuman's
    mask modifier drops the helper vertices)."""
    dg = bpy.context.evaluated_depsgraph_get()
    e = o.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(e, preserve_all_data_layers=True, depsgraph=dg)
    me.transform(o.matrix_world)
    n = bpy.data.objects.new(o.name + "_baked", me)
    bpy.context.scene.collection.objects.link(n)
    for g in o.vertex_groups:
        n.vertex_groups.new(name=g.name)
    names = {g.index: g.name for g in n.vertex_groups}
    ws = []
    for v in me.vertices:
        if w is not None:
            ws.append(w); continue
        tot = sp = 0.0
        for g in v.groups:
            nm = names.get(g.group, "")
            if rig and nm in rig.data.bones:
                tot += g.weight
                if nm.startswith(SPINE_BONES):
                    sp += g.weight
        ws.append(sp / tot if tot > 0 else 0.0)
    for g in list(n.vertex_groups):
        n.vertex_groups.remove(g)
    vg = n.vertex_groups.new(name="spine")
    for i, x in enumerate(ws):
        vg.add([i], x, "REPLACE")
    return n


def mat_texture(m, size, cache):
    """A material as glTF: its diffuse picture (times any tint and AO, shrunk to size) or its flat colour.
    Returns a material dict; pictures are shared through cache."""
    from PIL import Image
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    imgs = [x for x in nt.nodes if x.type == "TEX_IMAGE" and x.image]
    dif = next((x for x in imgs if x.image.colorspace_settings.name != "Non-Color"), None)
    ao = next((x for x in imgs if x.image.colorspace_settings.name == "Non-Color"), None)
    rough = round(float(bsdf.inputs["Roughness"].default_value), 3)
    if dif is None:
        c = list(bsdf.inputs["Base Color"].default_value)
        return {"pbrMetallicRoughness": {"baseColorFactor": c[:3] + [1.0], "metallicFactor": float(bsdf.inputs["Metallic"].default_value),
                                          "roughnessFactor": rough}}, None
    grey = any(x.type == "RGBTOBW" for x in nt.nodes)
    tint = None
    for x in nt.nodes:
        if x.type == "MIX" and x.blend_type == "MULTIPLY" and not x.inputs[7].links:
            tint = tuple(x.inputs[7].default_value[:3])
    key = (dif.image.filepath, ao.image.filepath if ao else "", tint, grey, size)
    alpha = m.get("cutout", False) or (bsdf.inputs["Alpha"].links and True)
    if key not in cache:
        im = Image.open(bpy.path.abspath(dif.image.filepath)).convert("RGBA")
        im = im.resize((size, size), Image.LANCZOS)
        a = np.asarray(im, np.float32) / 255
        rgb = a[:, :, :3]
        lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
        if grey:
            y = (lin * [0.2126, 0.7152, 0.0722]).sum(2, keepdims=True)
            lin = np.repeat(y, 3, 2)
        if tint:
            lin = lin * np.array([min(1, c * (1.5 if grey else 1)) for c in tint])
        if ao:
            ai = Image.open(bpy.path.abspath(ao.image.filepath)).convert("L").resize((size, size), Image.LANCZOS)
            lin = lin * (np.asarray(ai, np.float32)[:, :, None] / 255)
        out = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * np.clip(lin, 0, 1) ** (1 / 2.4) - 0.055)
        cache[key] = (np.clip(out, 0, 1), a[:, :, 3])
    return {"pbrMetallicRoughness": {"metallicFactor": 0.0, "roughnessFactor": rough}}, (key, alpha)


def crew_prims(j):
    """Per material: (P, N, I, UV, W) in Blender axes, vertices split at UV seams."""
    me = j.data
    me.calc_loop_triangles()
    uvl = me.uv_layers["UVMap"].data
    sp = j.vertex_groups["spine"].index
    pos = [v.co.copy() for v in me.vertices]
    wv = []
    for v in me.vertices:
        x = 0.0
        for g in v.groups:
            if g.group == sp:
                x = g.weight
        wv.append(x)
    # smooth normals per Blender vertex (area weighted), shared by every split copy
    VP = np.array([p[:] for p in pos], np.float64)
    T = np.array([t.vertices[:] for t in me.loop_triangles], np.int64)
    VN = np.zeros_like(VP)
    fn = np.cross(VP[T[:, 1]] - VP[T[:, 0]], VP[T[:, 2]] - VP[T[:, 0]])
    for k in range(3):
        np.add.at(VN, T[:, k], fn)
    VN /= np.maximum(np.linalg.norm(VN, axis=1, keepdims=True), 1e-12)
    out = {}
    for t in me.loop_triangles:
        d = out.setdefault(t.material_index, {"key": {}, "P": [], "N": [], "UV": [], "W": [], "I": []})
        tri = []
        for li, vi in zip(t.loops, t.vertices):
            u = uvl[li].uv
            k = (vi, round(u[0], 5), round(u[1], 5))
            if k not in d["key"]:
                d["key"][k] = len(d["P"]); d["P"].append(VP[vi]); d["N"].append(VN[vi])
                d["UV"].append((u[0] % 1.0 if u[0] > 1 else u[0], 1 - u[1])); d["W"].append(wv[vi])
            tri.append(d["key"][k])
        d["I"].append(tri)
    return {mi: tuple(np.array(d[x], np.float64 if x != "I" else np.int64) for x in ("P", "N", "I", "UV", "W"))
            for mi, d in out.items()}


TEX_SIZE = {"skin": 512, "top": 512, "bottom": 512, "boots": 256, "eyes": 128, "eyebrows": 256}


def build_crew():
    from PIL import Image
    import io
    G = Glb()
    G.g["materials"] = []; G.g["textures"] = []; G.g["images"] = []; G.g["samplers"] = [{"magFilter": 9729, "minFilter": 9987}]
    G.g["skins"] = []
    pics, picidx = {}, {}
    for name, pose, shirt, capc, gauge in CREW:
        rig, regions = L.make_person(CREW_SPEC)
        body = next(o for o, r in regions.items() if r == "skin" and o.parent == rig and "mh_asset" not in o)
        for o, r in regions.items():
            if r == "top":
                tint_material(o.data.materials[0], L.hexrgb(shirt))
                L.drop_inside(body, o)   # the body under the shirt pokes through once the spine sways
            if r == "hair":
                o.hide_render = True    # short hair under the cap
            path = o.get("mh_asset", "")
            if "eyebrow" in path:
                o.data.materials[0]["cutout"] = True
        L.rest(rig)
        pose(rig)
        cap = CA.add_cap(rig, body)
        cap.data.materials.clear(); cap.data.materials.append(flat_material("cap", L.hexrgb(capc), 0.7))
        extra = add_gauge(rig) if gauge else []
        bpy.context.view_layer.update()
        hip = rig.matrix_world @ rig.pose.bones["spine_01"].head
        parts = []
        for o, r in regions.items():
            if o.hide_render or o.type != "MESH":
                continue
            if "eyelash" in o.get("mh_asset", ""):
                continue
            parts.append(bake_keep(o, None, rig))
        parts.append(bake_keep(cap, 1.0))
        for o in extra:
            parts.append(bake_keep(o, 1.0))   # the gauge goes with the hands
        j = join_decimate(parts, 11000)
        low = min(v.co.z for v in j.data.vertices)
        hip = np.array([hip.x, hip.y, hip.z - low])
        hip3 = to_three(hip[None, :])[0]
        # two joints: the hips (origin) and the spine (lower back); weights = [hips, spine]
        j0 = len(G.g["nodes"]); G.g["nodes"].append({"name": name + "_hips", "children": [j0 + 1]})
        G.g["nodes"].append({"name": name + "_spine", "translation": hip3.tolist()})
        G.g["scenes"][0]["nodes"].append(j0)
        ib = np.zeros((2, 16), np.float32)
        for k in range(2):
            m = np.eye(4, dtype=np.float32)
            if k == 1:
                m[:3, 3] = -hip3
            ib[k] = m.T.ravel()          # column-major
        G.g["skins"].append({"joints": [j0, j0 + 1], "inverseBindMatrices": G.acc(ib, 5126, "MAT4"), "skeleton": j0})
        prims = []
        for mi, (P, N, I, UV, W) in sorted(crew_prims(j).items()):
            m = j.data.materials[mi]
            nm = m.name.split(".")[0]
            size = next((v for k, v in TEX_SIZE.items() if nm.startswith(k)), 256)
            md, tex = mat_texture(m, size, pics)
            md["name"] = nm
            if tex:
                key, alpha = tex
                if key not in picidx:
                    rgb, al = pics[key]
                    buf = io.BytesIO()
                    if alpha:
                        Image.fromarray((np.dstack([rgb, al]) * 255 + 0.5).astype(np.uint8), "RGBA").save(buf, "PNG", optimize=True)
                        mime = "image/png"
                    else:
                        Image.fromarray((rgb * 255 + 0.5).astype(np.uint8)).save(buf, "JPEG", quality=85, optimize=True)
                        mime = "image/jpeg"
                    G.g["images"].append({"bufferView": G.view(buf.getvalue()), "mimeType": mime})
                    G.g["textures"].append({"source": len(G.g["images"]) - 1, "sampler": 0})
                    picidx[key] = len(G.g["textures"]) - 1
                md["pbrMetallicRoughness"]["baseColorTexture"] = {"index": picidx[key]}
                if alpha:
                    md["alphaMode"] = "MASK"; md["alphaCutoff"] = 0.5; md["doubleSided"] = True
            G.g["materials"].append(md)
            L.log("  ", nm, "spine weight", round(float(W.mean()), 3), len(I), "tris")
            P = P.copy(); P[:, 2] -= low
            joints = np.zeros((len(P), 4), np.uint8); joints[:, 1] = 1
            w1 = np.round(np.clip(W, 0, 1) * 255)
            Wt = np.zeros((len(P), 4), np.float64); Wt[:, 1] = w1 / 255; Wt[:, 0] = (255 - w1) / 255
            pr, _ = G.prim(to_three(P), to_three(N), I, uv=UV if tex else None, joints=joints, weights=Wt,
                           material=len(G.g["materials"]) - 1, quant=False)
            prims.append(pr)
        ni = G.node(name, prims)
        G.g["nodes"][ni]["skin"] = len(G.g["skins"]) - 1
        L.log("crew", name, sum(len(x["attributes"]) for x in prims), "attrs", len(prims), "materials")
    G.write(MODELS / "pit-crew.glb")

if __name__ == "__main__":
    want = [a for a in sys.argv[1:] if not a.startswith("-") and a != "/tmp/pew-people-unused"]
    if not want or "folk" in want:
        build_folk()
    if not want or "crew" in want:
        build_crew()
