"""Export the roadside dispenser from an empty Blender background scene."""
import bpy, pathlib
bpy.ops.preferences.addon_enable(module='io_scene_gltf2')
bpy.ops.object.select_all(action='DESELECT')
pieces=[]
mats=[]
for name,rgb in [('Basalt',(.016,.032,.042)),('Porcelain',(.77,.86,.93)),('Turquoise',(.01,.51,.41)),('Amber',(1,.29,.02)),('Alloy',(.32,.39,.45))]:
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*rgb,1)
    m.metallic=.73 if name=='Alloy' else .21
    m.roughness=.26
    mats.append(m)
def part(i,x,y,z,w,d,h,r=.03,tilt=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    o=bpy.context.object
    o.scale=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=o.modifiers.new('Radius','BEVEL')
    mod.width=r
    mod.segments=4
    mod.harden_normals=True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    o.rotation_euler.y=tilt
    o.data.materials.append(mats[i])
    pieces.append(o)
part(0,0,0,.12,1.14,.71,.24,.08)
part(2,0,0,.67,.93,.51,1.06,.09)
part(1,0,0,1.46,1.04,.57,.99,.1)
part(0,0,-.281,1.51,.82,.062,.59)
part(3,0,0,1.97,1.04,.56,.1)
for i in range(4):
    part(4,0,-.27,.33+.059*i,.68,.025,.028,.011)
for i in range(3):
    for j in range(3):
        part(4,-.28+.077*i,-.322,1.26+j*.062,.058,.024,.044,.009)
part(2,.2,-.323,1.34,.26,.031,.076)
part(0,.54,-.08,1.3,.18,.25,.61,.07)
part(3,.616,-.22,1.25,.091,.124,.36,.04,-.31)
part(4,.61,-.17,1.52,.06,.07,.27,.02,.4)
curve=bpy.data.curves.new('Hose','CURVE')
curve.dimensions='3D'
curve.bevel_depth=.034
curve.bevel_resolution=4
s=curve.splines.new('BEZIER')
points=[(.51,.1,1.69),(.81,.09,1.63),(.91,0,.57),(.79,-.08,.18),(.57,-.19,.27),(.66,-.22,1.12)]
s.bezier_points.add(len(points)-1)
for pt,co in zip(s.bezier_points,points):
    pt.co=co
    pt.handle_left_type=pt.handle_right_type='AUTO'
ob=bpy.data.objects.new('Hose',curve)
bpy.context.collection.objects.link(ob)
ob.data.materials.append(mats[0])
bpy.ops.object.select_all(action='DESELECT')
ob.select_set(True)
bpy.context.view_layer.objects.active=ob
bpy.ops.object.convert(target='MESH')
bpy.ops.object.shade_smooth()
for obj in pieces:obj.select_set(True)
bpy.ops.object.join()
ob.name='Petrol'
bpy.ops.export_scene.gltf(filepath=str(pathlib.Path(__file__).resolve().parents[1]/'models/pump25.glb'),use_selection=True,export_format='GLB',export_texcoords=False)
