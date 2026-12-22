#!/usr/bin/env python3
"""A quick studio picture of a baked body, to judge shapes before the game is involved: preview.py fox out.png [x,y,z [tx,ty,tz]] ..."""
import json, os, struct, sys
import bpy
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carlib import ROOT, ROW

COL = dict(paint=((.03, .10, .30), .25, 0, 1), pane=((.01, .012, .015), .03, 0, 0), seal=((.01, .01, .01), .5, 0, 0), lens=((.75, .78, .8), .05, .3, 0), lamp=((.8, .8, .8), .1, .5, 0),
           grille=((.008, .008, .008), .6, 0, 0), black=((.012, .012, .013), .5, 0, 0), tail=((.35, .01, .01), .1, 0, 0), seam=((.004, .004, .004), .9, 0, 0),
           chrome=((.85, .85, .85), .08, 1, 0), amber=((.8, .25, .02), .15, 0, 0), alu=((.6, .6, .62), .25, 1, 0), satin=((.03, .03, .03), .4, .3, 0), carbon=((.02, .02, .022), .3, 0, 1), well=((.005, .005, .005), 1, 0, 0))
name, out = sys.argv[1], sys.argv[2]
shots = sys.argv[3:] or ["4.6,1.5,4.2", "-4.6,1.6,4.0"]
raw = open(os.path.join(ROOT, "models", "car-" + name + ".glb"), "rb").read()
jl = struct.unpack("<I", raw[12:16])[0]; J, BIN = json.loads(raw[20:20 + jl]), raw[28 + jl:]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
for n in J["nodes"]:
    pr = J["meshes"][n["mesh"]]["primitives"][0]; a = J["accessors"][pr["attributes"]["POSITION"]]; v = J["bufferViews"][a["bufferView"]]
    row = np.frombuffer(BIN, ROW, a["count"], v["byteOffset"]); ia = J["accessors"][pr["indices"]]
    ix = np.frombuffer(BIN, "<u2", ia["count"], J["bufferViews"][ia["bufferView"]]["byteOffset"]).reshape(-1, 3)
    k = n["name"]
    if k.startswith(("decal", "skin")): continue
    if k == "glass": k = "pane"
    if k == "head": k = "lamp"
    c, r, m, cc = COL.get(k, ((.5, .1, .5), .5, 0, 0)); mt = bpy.data.materials.new(k); mt.use_nodes = True; bs = mt.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*c, 1); bs.inputs["Roughness"].default_value = r; bs.inputs["Metallic"].default_value = m; bs.inputs["Coat Weight"].default_value = cc
    for sd in (1, -1):
        p = row["p"] / 32767 * n["scale"][0] * (1, 1, sd); nr = row["n"] / 127 * (1, 1, sd); i2 = ix if sd > 0 else ix[:, ::-1]
        P = np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1); N = np.stack([nr[:, 0], -nr[:, 2], nr[:, 1]], 1)
        me = bpy.data.meshes.new(k); me.from_pydata(P.tolist(), [], i2.tolist()); me.validate(); me.normals_split_custom_set_from_vertices(N.tolist()); me.materials.append(mt)
        sc.collection.objects.link(bpy.data.objects.new(k, me))
wm = bpy.data.materials.new("tyre"); wm.use_nodes = True; wm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.01, .01, .01, 1)
rw = J["nodes"][0]["extras"]["rows"]; w = lambda x: np.interp(x, [r[0] for r in rw], [r[4] for r in rw])
for x, r in J["nodes"][0]["extras"]["meta"].get("wheels", [(-1.27, .343), (1.28, .33)]):
    for sd in (1, -1):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=.22, vertices=40, location=(x, -sd * (w(x) - .13), r), rotation=(np.pi / 2, 0, 0)); bpy.context.object.data.materials.append(wm)
bpy.ops.mesh.primitive_plane_add(size=60); fl = bpy.data.materials.new("f"); fl.use_nodes = True; fl.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.12, .12, .12, 1); bpy.context.object.data.materials.append(fl)
W = bpy.data.worlds.new("w"); W.use_nodes = True; sc.world = W; nt = W.node_tree; bg = nt.nodes["Background"]
g = nt.nodes.new("ShaderNodeTexGradient"); tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (0, np.pi / 2, 0); rp = nt.nodes.new("ShaderNodeValToRGB")
nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"]); nt.links.new(mp.outputs[0], g.inputs[0]); nt.links.new(g.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], bg.inputs[0])
rp.color_ramp.elements[0].color = (.9, .93, 1, 1); rp.color_ramp.elements[1].color = (.18, .32, .6, 1); rp.color_ramp.elements[1].position = .7
bg.inputs[0].default_value = (.6, .7, .9, 1)
l = bpy.data.lights.new("k", "SUN"); l.energy = 3; l.angle = .05; lo = bpy.data.objects.new("k", l); lo.rotation_euler = (.75, .3, .5); sc.collection.objects.link(lo)
cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
sc.render.engine = "CYCLES"; sc.cycles.samples = 16; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3; sc.render.resolution_x, sc.render.resolution_y = 900, 520
from PIL import Image
ims = []
for i, s in enumerate(shots):
    q = [float(v) for v in s.replace(":", ",").split(",")] + [0, .6, 0, 32][len(s.replace(":", ",").split(",")) - 3:]
    f, t = Vector((q[0], -q[2], q[1])), Vector((q[3], -q[5], q[4])); cam.angle = np.radians(q[6] * 1.5); co.location = f; co.rotation_euler = (t - f).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = "/tmp/_pv%d_%d.png" % (os.getpid(), i); bpy.ops.render.render(write_still=True); ims.append(Image.open(sc.render.filepath).convert("RGB"))
o = Image.new("RGB", (900 * min(2, len(ims)), 520 * ((len(ims) + 1) // 2)))
for i, m in enumerate(ims): o.paste(m, (900 * (i % 2), 520 * (i // 2)))
o.save(out)
