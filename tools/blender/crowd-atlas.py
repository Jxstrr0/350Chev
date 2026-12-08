"""Render the crowd atlas tiles: four MakeHuman people (m1, f1, m2, f2) in six poses, bare-headed
and in a ball cap, each as a lit render and a region-mask render (shirt red, skin green,
trousers and hair blue). tools/blender/crowd-pack.py turns them into tex/crowd.jpg.

    python3.11 tools/blender/crowd-atlas.py -- /tmp/crowd-tiles [m1 f1 ...]

About 30 s a person on four cores. ONLY_POSES=4 re-renders one pose."""
from __future__ import annotations
import sys, math, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import os
import bpy
import numpy as np
from mathutils import Vector
import people_lib as L

TILE_W, TILE_H = 168, 512          # 0.5 cm a pixel; 0.84 m by 2.56 m
OUT = Path(sys.argv[sys.argv.index("--") + 1]) if "--" in sys.argv else Path("/tmp/atlas")
OUT.mkdir(parents=True, exist_ok=True)

BODIES = {
    "m1": {"gender": 1.0, "age": 0.45, "weight": 0.55, "muscle": 0.55, "height": 0.52,
           "race": {"african": 0.15, "asian": 0.1, "caucasian": 0.75}, "skin": "young_caucasian_male",
           "hair": "short02", "hairColour": "#3a2a1c",
           "clothes": [["polo", "top"], ["jeans", "bottom"], ["boots_m", "bottom"]]},
    "f1": {"gender": 0.0, "age": 0.42, "weight": 0.5, "muscle": 0.45, "height": 0.45,
           "race": {"african": 0.15, "asian": 0.2, "caucasian": 0.65}, "skin": "young_caucasian_female",
           "hair": "bob_blunt", "hairColour": "#3a2a1c",
           "clothes": [["polo", "top"], ["cargo_pants", "bottom"], ["boots_f", "bottom"]]},
    "m2": {"gender": 1.0, "age": 0.72, "weight": 0.85, "muscle": 0.5, "height": 0.48,
           "race": {"african": 0.3, "asian": 0.1, "caucasian": 0.6}, "skin": "middleage_caucasian_male",
           "hair": "short04", "hairColour": "#2a221c",
           "clothes": [["sweater", "top"], ["cargo_pants", "bottom"], ["boots_m", "bottom"]]},
    "f2": {"gender": 0.0, "age": 0.62, "weight": 0.65, "muscle": 0.4, "height": 0.42,
           "race": {"african": 0.35, "asian": 0.15, "caucasian": 0.5}, "skin": "middleage_caucasian_female",
           "hair": "ponytail01", "hairColour": "#2a221c",
           "clothes": [["sweater", "top"], ["wool_pants", "bottom"], ["boots_f", "bottom"]]},
}

DOWN = (0, 0, -1)
UP = (0, 0, 1)
FWD = (0, -1, 0)


def arms(rig, l_up, l_lo, r_up=None, r_lo=None):
    """l_* for the person's left arm (+x); right mirrors x unless given."""
    mir = lambda v: (-v[0], v[1], v[2])
    L.aim(rig, "upperarm_l", l_up); L.aim(rig, "lowerarm_l", l_lo)
    L.aim(rig, "upperarm_r", r_up or mir(l_up)); L.aim(rig, "lowerarm_r", r_lo or mir(l_lo))


def seat(rig):
    for s in "lr":
        x = 0.1 if s == "l" else -0.1
        L.aim(rig, f"thigh_{s}", (x, -1, 0.04))
        L.aim(rig, f"calf_{s}", (x * 0.4, 0.08, -1))
        L.aim(rig, f"foot_{s}", (x * 0.3, -1, -0.25))


def stand(rig):
    for s in "lr":
        x = 0.04 if s == "l" else -0.04
        L.aim(rig, f"thigh_{s}", (x, 0.0, -1)); L.aim(rig, f"calf_{s}", (x * 0.5, 0.02, -1))


POSES = [
    # 0 seated, hands on knees
    ("seated", lambda r: (seat(r), arms(r, (0.12, -0.35, -0.93), (0.02, -0.95, -0.3)))),
    # 1 seated, a drink up in one hand
    ("seated", lambda r: (seat(r), arms(r, (0.12, -0.35, -0.93), (0.02, -0.95, -0.3), (-0.2, -0.3, -0.93), (-0.05, -0.55, 0.83)))),
    # 2 standing
    ("standing", lambda r: (stand(r), arms(r, (0.13, 0.02, -1), (0.06, -0.12, -1)))),
    # 3 standing, arms up
    ("standing", lambda r: (stand(r), arms(r, (0.42, -0.05, 0.9), (0.3, -0.08, 0.95)))),
    # 4 standing, holding a card up
    ("standing", lambda r: (stand(r), arms(r, (0.2, -0.25, 0.95), (0.1, -0.1, 1)))),
    # 5 crew, hands on hips
    ("standing", lambda r: (stand(r), arms(r, (0.62, 0.1, -0.68), (-0.55, 0.18, -0.6)))),
]


def add_cap(rig, body):
    """A ball cap of our own: a dome over the crown and a brim, on the head bone."""
    import bmesh
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    e = body.evaluated_get(dg); me = e.to_mesh()
    pts = [e.matrix_world @ v.co for v in me.vertices]
    e.to_mesh_clear()
    top = max(p.z for p in pts)
    near = [p for p in pts if p.z > top - 0.12]
    cx = sum(p.x for p in near) / len(near); cy = sum(p.y for p in near) / len(near)
    rx = max(abs(p.x - cx) for p in near) + 0.012; ry = max(abs(p.y - cy) for p in near) + 0.012
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=1.0)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.05], context="VERTS")
    for v in bm.verts:
        v.co = Vector((cx + v.co.x * rx, cy + v.co.y * ry, top - 0.075 + max(v.co.z, 0) * 0.105))
    # the brim, out the front (-y)
    brim = bmesh.ops.create_circle(bm, cap_ends=True, segments=20, radius=1.0)
    for v in brim["verts"]:
        v.co = Vector((cx + v.co.x * rx * 0.85, cy - ry * 0.75 + min(v.co.y, 0.15) * ry * 0.85, top - 0.07 - 0.02 * max(-v.co.y, 0)))
    m = bpy.data.meshes.new("cap"); bm.to_mesh(m); bm.free()
    o = bpy.data.objects.new("cap", m); bpy.context.scene.collection.objects.link(o)
    mod = o.modifiers.new("solid", "SOLIDIFY"); mod.thickness = 0.006
    mat = bpy.data.materials.new("cap"); mat.use_nodes = True
    mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.6, 0.6, 0.6, 1)
    mat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.75
    m.materials.append(mat)
    o.parent = rig; o.parent_type = "BONE"; o.parent_bone = "head"
    o.matrix_parent_inverse = (rig.matrix_world @ rig.pose.bones["head"].matrix @ __import__("mathutils").Matrix.Translation((0, rig.data.bones["head"].length, 0))).inverted()
    return o


def add_card(rig):
    """The wave card: a board held up between the hands."""
    bpy.context.view_layer.update()
    l = rig.matrix_world @ rig.pose.bones["hand_l"].tail; r = rig.matrix_world @ rig.pose.bones["hand_r"].tail
    c = (l + r) / 2
    bpy.ops.mesh.primitive_plane_add(size=1, location=(c.x, c.y - 0.04, c.z + 0.02), rotation=(math.radians(90), 0, 0))
    o = bpy.context.active_object; o.scale = (0.62, 0.36, 1)
    o.visible_shadow = False   # the card is painted by the game, so it must not darken the shirt behind it
    mat = bpy.data.materials.new("card"); mat.use_nodes = True
    mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.85, 0.85, 0.85, 1)
    o.data.materials.append(mat)
    return o


def setup_scene():
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = 48
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.resolution_x, sc.render.resolution_y = TILE_W, TILE_H
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.5, 0.55, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.6
    ld = bpy.data.lights.new("key", "AREA"); ld.energy = 600; ld.size = 3
    lo = bpy.data.objects.new("key", ld); sc.collection.objects.link(lo)
    lo.location = (1.2, -3.5, 3.5); lo.rotation_euler = (math.radians(50), 0, math.radians(18))
    cd = bpy.data.cameras.new("cam"); cd.type = "ORTHO"; cd.ortho_scale = 2.56
    co = bpy.data.objects.new("cam", cd); sc.collection.objects.link(co); sc.camera = co
    co.rotation_euler = (math.radians(90), 0, 0)
    return co


def lowest(objs):
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    z = 9
    for o in objs:
        e = o.evaluated_get(dg)
        me = e.to_mesh()
        for v in me.vertices:
            z = min(z, (e.matrix_world @ v.co).z)
        e.to_mesh_clear()
    return z


def render(path):
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def region_mats(regions):
    col = {"top": (1, 0, 0), "skin": (0, 1, 0), "bottom": (0, 0, 1), "hair": (1, 0, 1), "card": (1, 0, 0)}
    saved = {}
    for o, reg in regions.items():
        saved[o] = [m for m in o.data.materials]
        m = bpy.data.materials.new("mask_" + reg); m.use_nodes = True
        nt = m.node_tree; nt.nodes.clear()
        em = nt.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value = (*col[reg], 1)
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        src = saved[o][0] if saved[o] else None
        # keep cut-out alpha (hair, brows) in the mask too
        if src and src.node_tree:
            tex = next((n for n in src.node_tree.nodes if n.type == "TEX_IMAGE"), None)
            bs = src.node_tree.nodes.get("Principled BSDF")
            if tex and bs and bs.inputs["Alpha"].is_linked:
                t2 = nt.nodes.new("ShaderNodeTexImage"); t2.image = tex.image
                tr = nt.nodes.new("ShaderNodeBsdfTransparent")
                mx = nt.nodes.new("ShaderNodeMixShader")
                nt.links.new(t2.outputs["Alpha"], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2])
                nt.links.new(mx.outputs[0], out.inputs[0])
                o.data.materials.clear(); o.data.materials.append(m); continue
        nt.links.new(em.outputs[0], out.inputs[0])
        o.data.materials.clear(); o.data.materials.append(m)
    return saved


def restore(saved):
    for o, mats in saved.items():
        o.data.materials.clear()
        for m in mats:
            o.data.materials.append(m)


ONLY = [int(x) for x in os.environ.get("ONLY_POSES", "").split(",") if x]


def main():
    args = sys.argv[sys.argv.index("--") + 2:] if "--" in sys.argv else []
    bodies = [b for b in BODIES if not args or b in args]
    for bid in bodies:
        spec = BODIES[bid]
        rig, regions = L.make_person(spec)
        body = next(o for o, r in regions.items() if r == "skin" and o.parent == rig and "mh_asset" not in o)
        cam = setup_scene()
        for hat in (0, 1):
            cap = None
            hair = [o for o, r in regions.items() if r == "hair"]
            for pi, (kind, fn) in enumerate(POSES):
                if ONLY and pi not in ONLY:
                    continue
                L.rest(rig)
                if hat and cap is None:
                    cap = add_cap(rig, body); regions[cap] = "hair"
                    for h in hair:
                        h.hide_render = spec["hair"].startswith("short")
                fn(rig)
                card = None
                if pi == 4:
                    card = add_card(rig); regions[card] = "card"
                low = lowest([o for o in regions if not o.hide_render])
                ref = low + (0.5 if kind == "seated" else 0.13)
                cam.location = (0, -5, ref - 0.5 + 1.28)
                tag = f"{bid}_{pi}{'h' if hat else ''}"
                render(OUT / f"{tag}_lit.png")
                saved = region_mats({o: r for o, r in regions.items()})
                sc = bpy.context.scene; s = sc.cycles.samples; sc.cycles.samples = 16; sc.cycles.use_denoising = False
                render(OUT / f"{tag}_mask.png")
                sc.cycles.samples = s; sc.cycles.use_denoising = True
                restore(saved)
                if card:
                    del regions[card]; bpy.data.objects.remove(card, do_unlink=True)
                L.log("rendered", tag)
            if cap:
                del regions[cap]; bpy.data.objects.remove(cap, do_unlink=True)
            for h in hair:
                h.hide_render = False


if __name__ == "__main__":
    main()
