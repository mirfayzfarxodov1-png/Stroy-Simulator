"""Run Blender 4.3 in background with -- input.glb output.glb."""
import bpy, bmesh, sys
from pathlib import Path
src, out = [str(Path(p).resolve()) for p in sys.argv[-2:]]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
for mesh in bpy.data.meshes:
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=0.000002)
    for face in bm.faces:
        face.smooth = True
    for edge in bm.edges:
        edge.smooth = edge.calc_face_angle(2.0) < 1.16
    # Relax bevels without changing articulation, attachment origins or hard seams.
    verts = [v for v in bm.verts if all(e.smooth for e in v.link_edges)]
    bmesh.ops.smooth_vert(bm, verts=verts, factor=0.19, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    # Round the rectangular leather pads and fingers around each island's long axis.
    pending = set(bm.verts)
    while pending:
        stack = [pending.pop()]
        for v in stack:
            for edge in v.link_edges:
                other = edge.other_vert(v)
                if other in pending:
                    stack.append(other)
                    pending.remove(other)
        lo = [min(v.co[i] for v in stack) for i in range(3)]
        hi = [max(v.co[i] for v in stack) for i in range(3)]
        mid = [(a+b)/2 for a,b in zip(lo,hi)]
        radii = [(b-a)/2 for a,b in zip(lo,hi)]
        if min(radii)<0.0005:
            continue
        strength = 0.32 if mesh.name.startswith("Wrist") else 0.77
        for v in stack:
            uvw = [(v.co[i]-mid[i])/radii[i] for i in range(3)]
            for i in range(3):
                a,b = uvw[(i+1)%3],uvw[(i+2)%3]
                factor = (1 - (a*a+b*b)*0.5 + a*a*b*b/3)**0.5
                v.co[i] = mid[i]+(v.co[i]-mid[i])*(1-strength*(0.15 if i == 2 else 1)*(1-factor))
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    if mesh.has_custom_normals:
        mesh.normals_split_custom_set([(0,0,0)]*len(mesh.loops))
    mesh.update()
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animation_mode='NLA_TRACKS', export_force_sampling=True)
