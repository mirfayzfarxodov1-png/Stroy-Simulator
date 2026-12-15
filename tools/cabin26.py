"""Build Atlas' footwell, stitched tunnel and side bolsters. Coordinates in metres."""
from pathlib import Path
import bpy, math
bpy.ops.preferences.addon_enable(module='io_scene_gltf2')
bpy.ops.object.select_all(action='DESELECT')
parts=[]
materials=[]
for name,color,metal,rough in [
 ('Carpet',(.012,.018,.026),0,.95),('Graphite',(.028,.045,.058),.08,.52),
 ('Aluminium',(.29,.35,.4),.78,.24),('Cognac',(.23,.071,.025),0,.56),
 ('Stitch',(.78,.38,.09),0,.65),('Ambient',(.02,.64,.53),.22,.22)]:
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*color,1)
    mat.metallic=metal
    mat.roughness=rough
    materials.append(mat)
def finish(i):
    o=bpy.context.object
    o.data.materials.append(materials[i])
    parts.append(o)
def pad(i,x,y,z,w,h,d,r=.01,tilt=0,segments=4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    o=bpy.context.object
    o.scale=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=o.modifiers.new('Rolled edges','BEVEL')
    mod.width=r
    mod.segments=segments
    mod.harden_normals=True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    o.rotation_euler.x=tilt
    finish(i)
def ring(i,x,y,z,r,t):
    bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=10,major_radius=r,minor_radius=t,location=(x,-z,y))
    bpy.ops.object.shade_smooth()
    finish(i)
pad(0,0,-.718,.38,2.25,.124,2.15,.044)
pad(0,0,-.412,-.206,2.15,.80,.165,.04)
pad(1,0,-.209,-.059,1.7,.198,.192,.054)
pad(1,0,-.625,.22,.55,.05,.67,.024)
for i in range(12):
    pad(0,0,-.596,.02+i*.04,.46,.012,.013,.004,segments=2)
for side in [-1,1]:
    pad(1,.735*side,-.393,.366,.17,.737,1.93,.047)
    pad(3,.32*side,-.508,.73,.142,.36,.64,.07,segments=8)
    pad(0,.14*side,-.521,.66,.281,.29,.67,.123,segments=8)
    pad(3,.14*side,-.386,.61,.221,.059,.48,.028)
    pad(4,.243*side,-.377,.61,.004,.012,.41,.002)
for x,w,h in [(-.161,.107,.092),(.047,.11,.096),(.187,.069,.149)]:
    pad(1,x,-.363,.009,.038,.32,.031,.008,.31)
    pad(2,x,-.479,.074,w,h,.024,.011,-.32)
    for j in range(4):
        pad(0,x,-.506+j*.019,.089-j*.006,w*.81,.008,.007,.003,-.32,2)
pad(1,.424,-.395,.357,.293,.429,.86,.082,segments=8)
pad(2,.424,-.182,.348,.264,.032,.65,.015)
pad(0,.424,-.163,.348,.23,.021,.622,.01)
for z in [.42,.568]:
    ring(2,.424,-.15,z,.061,.008)
    ring(5,.424,-.15,z,.05,.002)
pad(2,.424,-.106,.204,.045,.146,.064,.021)
pad(3,.424,-.022,.204,.088,.087,.122,.042,segments=8)
pad(2,.424,.019,.204,.061,.014,.078,.006)
for i in range(6):
    pad(5 if i==2 else 1,.342,-.145,.094+i*.038,.033,.013,.024,.005)
bpy.ops.object.select_all(action='DESELECT')
for o in parts:o.select_set(True)
bpy.context.view_layer.objects.active=parts[0]
bpy.ops.object.join()
bpy.context.object.name='AtlasFootwell'
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'models/footwell26.glb'),use_selection=True,export_format='GLB',export_texcoords=False)
