"""Road traffic shares two compact silhouettes. Preserve wheels and material seams."""
import bpy,os
for stem in ['sedan29','van28']:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=os.path.abspath('models/'+stem+'.glb'))
 for o in list(bpy.context.scene.objects):
  if o.type!='MESH':continue
  bpy.context.view_layer.objects.active=o
  bpy.ops.object.mode_set(mode='EDIT')
  bpy.ops.mesh.select_all(action='SELECT')
  bpy.ops.mesh.remove_doubles(threshold=.0001)
  bpy.ops.object.mode_set(mode='OBJECT')
  mod=o.modifiers.new('Road distance','DECIMATE')
  mod.ratio=.21 if 'Wheel' not in o.name else .18
  bpy.ops.object.modifier_apply(modifier=mod.name)
 bpy.ops.export_scene.gltf(filepath=os.path.abspath('models/road'+stem+'.glb'),export_format='GLB',export_normals=True)
