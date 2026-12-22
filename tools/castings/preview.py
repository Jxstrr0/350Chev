#!/usr/bin/env python3
"""A quick clay render of a family's parts, to judge shapes before the game is involved (a few seconds a picture).

  python3.11 tools/castings/preview.py cast-ohv.glb out.png headEnd:2.3:0:0 headSlice:0.67 "headSlice:-0.67" headEnd:-1.34:0:0:-1 [--from 3,2,4] [--at 0,0.5,0] [--fov 35]

Each part is name:x:y:z:sx:rx (sx = -1 mirrors it along x; rx turns it round x, in degrees)."""
import json, os, struct, sys
import bpy
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castlib import ROW

A = sys.argv[1:]
def opt(k, d):
    if k in A:
        i = A.index(k); v = A[i + 1]; del A[i:i + 2]; return [float(q) for q in v.split(",")]
    return d
FROM, AT, FOV = opt("--from", [4, 2.5, 5]), opt("--at", [0, 0.5, 0]), opt("--fov", [30])
path, out, items = A[0], A[1], A[2:]
if not os.path.exists(path):
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "models", path)
raw = open(path, "rb").read()
jl = struct.unpack("<I", raw[12:16])[0]
J, BIN = json.loads(raw[20:20 + jl]), raw[28 + jl:]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
mat = bpy.data.materials.new("clay"); mat.use_nodes = True
bs = mat.node_tree.nodes["Principled BSDF"]; bs.inputs["Roughness"].default_value = 0.42; bs.inputs["Metallic"].default_value = 0.6
at = mat.node_tree.nodes.new("ShaderNodeVertexColor"); at.layer_name = "ao"; mat.node_tree.links.new(at.outputs[0], bs.inputs["Base Color"])
B2 = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
def mesh(name):
    n = next(q for q in J["nodes"] if q["name"].split("__")[0] == name)
    pr = J["meshes"][n["mesh"]]["primitives"][0]; a = J["accessors"][pr["attributes"]["POSITION"]]; v = J["bufferViews"][a["bufferView"]]
    row = np.frombuffer(BIN, ROW, a["count"], v["byteOffset"])
    ia = J["accessors"][pr["indices"]]; ix = np.frombuffer(BIN, "<u2", ia["count"], J["bufferViews"][ia["bufferView"]]["byteOffset"]).reshape(-1, 3)
    return row["p"] / 32767 * n["scale"][0], row["n"] / 127, 1 - row["a"] / 255, ix
for it in items:
    q = it.split(":"); nm = q[0]; g = [float(i) for i in q[1:]] + [0, 0, 0, 1, 0][len(q) - 1:]
    p, nr, ao, ix = mesh(nm)
    if g[3] < 0: ix = ix[:, ::-1]
    me = bpy.data.meshes.new(nm); me.from_pydata(p.tolist(), [], ix.tolist())
    c = me.color_attributes.new("ao", "FLOAT_COLOR", "POINT"); c.data.foreach_set("color", np.stack([ao * .6] * 3 + [ao * 0 + 1], 1).ravel())
    me.normals_split_custom_set_from_vertices(nr.tolist()); me.materials.append(mat)
    o = bpy.data.objects.new(nm, me); sc.collection.objects.link(o)
    o.matrix_world = B2 @ Matrix.Rotation(np.radians(g[4]), 4, "X") @ Matrix.Translation(g[:3]) @ Matrix.Diagonal((g[3], 1, 1, 1))
w = bpy.data.worlds.new("w"); w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.45, .5, .58, 1); sc.world = w
l = bpy.data.lights.new("k", "SUN"); l.energy = 3.5; l.angle = 0.1; lo = bpy.data.objects.new("k", l); lo.rotation_euler = (0.7, 0.35, 0.6); sc.collection.objects.link(lo)
cam = bpy.data.cameras.new("c"); cam.angle = np.radians(FOV[0]); co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
f, t = B2 @ Vector(FROM), B2 @ Vector(AT); co.location = f; co.rotation_euler = (t - f).to_track_quat("-Z", "Y").to_euler()
sc.render.engine = "CYCLES"; sc.cycles.samples = 24; sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y = 1100, 700; sc.render.filepath = os.path.abspath(out)
bpy.ops.render.render(write_still=True)
