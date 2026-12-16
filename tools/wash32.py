"""Blender 4.3. Wash portal, twin brush rotors and illuminated trim."""
import bpy, math, os
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,rgb,metal=.1):
 m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.metallic=metal;m.roughness=.32
 return m
navy=mat("Graphite",(.02,.048,.095),.55)
teal=mat("Ocean",(.01,.42,.41)); ivory=mat("Ceramic",(.82,.88,.91))
lime=mat("Lime",(.65,.95,.06));steel=mat("Steel",(.35,.43,.5),.75)
blue=mat("Indigo",(.042,.12,.45));cyan=mat("Cyan",(.04,.75,.89))
parts=[]
def finish(m):
 o=bpy.context.object;o.data.materials.append(m);parts.append(o);return o
def block(x,z,y,w,d,h,m,b=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
 o=finish(m);o.dimensions=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if b:
  bevel=o.modifiers.new("Fillet","BEVEL");bevel.width=b;bevel.segments=3
  bpy.ops.object.modifier_apply(modifier=bevel.name)
 return o
def join(name):
 bpy.ops.object.select_all(action="DESELECT")
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join()
 parts[0].name=name;parts.clear()
block(0,0,.056,4.12,8,.08,navy,.035)
for k in [-1,1]:
 block(k*1.69,0,.109,.06,7.95,.02,lime)
 block(k*.94,0,.107,.31,7.8,.018,steel)
 for i in range(-12,13):block(k*.94,i*.3,.12,.27,.047,.01,navy)
 for d in [-2.75,2.75]:
  x=k*1.98
  block(x,d,1.72,.44,.69,3.41,teal,.105)
  block(x,d,.38,.51,.77,.61,navy,.064)
  block(x,d,1.83,.52,.34,2.21,ivory,.05)
  block(x,d,1.78,.18,.72,1.87,navy,.04)
  for i in range(7):block(x,d,1.12+i*.212,.098,.74,.099,lime)
 block(1.89*k,0,3.23,.28,6.18,.24,steel,.048)
 block(1.55*k,0,3.12,.081,5.63,.074,cyan)
for d in [-2.75,2.75]:
 block(0,d,3.38,4.48,.87,.79,navy,.16)
 block(0,d,3.04,3.76,.87,.088,lime,.035)
for i in range(-3,4):block(0,i*.7,3.37,3.86,.14,.13,steel)
join("Portal")
for k in [-1,1]:
 bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=.112,depth=2.96,location=(k*1.5,0,1.64));finish(steel)
 for i in range(12):
  for n in range(8):
   a=n*math.tau/8+i*.116
   b=block(k*1.5+.31*math.cos(a),-.31*math.sin(a),.36+i*.187,.56,.115,.17,[blue,cyan,teal][(i//2+n//4)%3])
   b.rotation_euler.z=a+.15
 join("BrushLeft" if k>0 else "BrushRight")
bpy.ops.export_scene.gltf(filepath=os.path.abspath("models/wash32.glb"),export_format="GLB")
