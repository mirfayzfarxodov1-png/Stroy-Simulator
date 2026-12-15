import bpy, pathlib
root=pathlib.Path(__file__).resolve().parents[1]
bpy.ops.preferences.addon_install(filepath=str(root/'tools/stroy_gate.py'),overwrite=True)
bpy.ops.preferences.addon_enable(module='stroy_gate')
bpy.ops.preferences.addon_enable(module='io_scene_gltf2')
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.mesh.stroy_gate()
bpy.ops.export_scene.gltf(filepath=str(root/'models/gate24.glb'),use_selection=True,export_format='GLB',export_texcoords=False)
