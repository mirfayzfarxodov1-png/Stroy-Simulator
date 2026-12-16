"""Blender 4.3. Roadside assistance kit, origin at centre of the parking bay."""
import bpy,os,math
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,rgb,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.metallic=metal;m.roughness=.39
 return m
red=mat("Flare",(.99,.05,.005));rubber=mat("Rubber",(.023,.028,.033))
silver=mat("Alloy",(.65,.73,.8),.64);white=mat("Tape",(.94,.98,1));amber=mat("Toolbox",(1,.35,.01))
def finish(m,b=0):
 o=bpy.context.object;o.data.materials.append(m)
 if b:
  mod=o.modifiers.new('Edge','BEVEL');mod.width=b;mod.segments=2
  bpy.ops.object.modifier_apply(modifier=mod.name)
 return o
def box(x,y,h,w,d,z,m,b=.015):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-y,h))
 o=bpy.context.object;o.dimensions=(w,d,z);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(m,b)
for x,y in [(1.82,-3.5),(-1.82,-3.5),(1.82,3.5),(-1.82,3.5),(1.82,6.7)]:
 box(x,y,.05,.48,.48,.078,rubber,.032)
 for i,(a,b) in enumerate(zip([0,.21,.3,.42,.5],[.21,.3,.42,.5,.66])):
  bpy.ops.mesh.primitive_cone_add(vertices=16,radius1=.19-.22*a,radius2=.19-.22*b,depth=b-a,location=(x,-y,.088+(a+b)/2))
  finish([red,white][i%2]);bpy.ops.object.shade_smooth_by_angle()
for x in [-.34,.34]:box(x,4,.05,.095,.43,.074,rubber)
for w,z,m,d in [(1,.12,red,.114),(.71,.199,white,.046)]:
 for i in range(3):
  angle=i*math.tau/3;r=w/math.sqrt(12)
  o=box(r*math.sin(angle),4,z+r*(1-math.cos(angle)),w,.06,d,m)
  o.rotation_euler.y=-angle
bpy.ops.mesh.primitive_torus_add(major_segments=32,minor_segments=12,major_radius=.296,minor_radius=.105,location=(1.44,-5.45,.148))
finish(rubber);bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=.214,depth=.16,location=(1.44,-5.45,.148))
finish(silver,.015)
for i in range(6):
 a=i*math.pi/3
 bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=.041,depth=.01,location=(1.44+.139*math.sin(a),-5.45+.139*math.cos(a),.23))
 finish(rubber);bpy.ops.object.shade_smooth()
box(1.45,4.46,.18,.64,.355,.29,amber,.036)
box(1.45,4.46,.26,.66,.37,.043,rubber)
box(1.45,4.46,.366,.3,.064,.075,rubber)
for x in [1.27,1.63]:box(x,4.27,.26,.067,.032,.11,silver)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.join()
bpy.ops.export_scene.gltf(filepath=os.path.abspath("models/rescue31.glb"),export_format='GLB')
