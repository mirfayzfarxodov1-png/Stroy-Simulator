"""Sculpt two cumulus profiles using Blender metaballs, then bake smooth normals."""
import bpy, random, os
bpy.ops.wm.read_factory_settings(use_empty=True)
for n in range(2):
 rng=random.Random(372+n)
 m=bpy.data.metaballs.new('Vapour')
 m.resolution=.23
 m.threshold=.58
 obj=bpy.data.objects.new("Cumulus"+str(n),m)
 bpy.context.collection.objects.link(obj)
 for i in range(45):
  e=m.elements.new()
  x=rng.uniform(-4,4)
  e.co=(x,rng.uniform(-1.2,1.2),rng.uniform(.05,.65)+(1-abs(x)/4)**2*rng.uniform(.1,1.7+n))
  e.radius=rng.uniform(.8,1.65)
 bpy.context.view_layer.objects.active=obj
 obj.select_set(True)
 bpy.ops.object.convert(target='MESH')
 obj=bpy.context.object
 for v in obj.data.vertices:
  if v.co.z<0:v.co.z*=.34
 bpy.ops.object.shade_smooth()
 dec=obj.modifiers.new('Contour','DECIMATE')
 dec.ratio=.24
 bpy.ops.object.modifier_apply(modifier=dec.name)
 obj.select_set(False)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('models/cumulus37.glb'),export_format='GLB')
