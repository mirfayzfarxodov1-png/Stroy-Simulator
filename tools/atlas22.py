"""Run from repository root with blender -b -P tools/atlas22.py."""
import os, bpy
from math import sin, cos, pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath("models/pikap.glb"))
objects=list(bpy.context.selected_objects)
def mat(key):
    return bpy.data.materials[key]
parts=[]
def add(m):
    o=bpy.context.object
    o.data.materials.append(mat(m))
    parts.append(o)
    return o
def bar(m,loc,size,ang=0,edge=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=add(m)
    o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.x=ang
    if edge:
        b=o.modifiers.new("Edge","BEVEL")
        b.width=edge
        b.segments=2
        bpy.ops.object.modifier_apply(modifier=b.name)
def join(o):
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts+[o]:p.select_set(True)
    bpy.context.view_layer.objects.active=o
    bpy.ops.object.join()
    parts.clear()
for o in objects:
    if not o.name.startswith("Wheel"):continue
    sign=1 if o.location.x>0 else -1
    def position(x,r=0,a=0):
        return o.location+Vector((sign*x,r*cos(a),r*sin(a)))
    for r,t,x,m in [(.238,.014,.19,'silver'),(.303,.006,.155,'rubber'),(.106,.008,.205,'steel')]:
        bpy.ops.mesh.primitive_torus_add(major_segments=48,minor_segments=6,major_radius=r,minor_radius=t,location=position(x),rotation=(0,pi/2,0))
        add(m)
        bpy.ops.object.shade_smooth()
    for j in range(8):
        a=j*pi/4
        bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.014,depth=.022,location=position(.215,.077,a),rotation=(0,pi/2,0))
        add("silver")
        bar("steel",position(.188,.165,a+.2),(.027,.123,.031),a+.39)
    for j in range(36):
        a=j*pi/18
        bar("rubber",position(.147,.365,a),(.04,.062,.023),a+.21)
    join(o)
for side in [-1,1]:
    for j in range(10):
        bar("ink",(side*.995,-.54+j*.13,.525),(.113,.038,.018))
    for j in range(6):
        bar("silver",(side*(.50+.056*j),-1.892,1.0),(.031,.018,.051),edge=.005)
    bar("ink",(side*.901,-.1,1.103),(.043,.214,.057),edge=.015)
    bar("silver",(side*.923,-.1,1.109),(.018,.159,.028),edge=.008)
    bar("steel",(side*.887,1.34,.978),(.026,.49,.047),edge=.01)
    for k in range(3):
        bar("gold",(side*.908,1.15+.067*k,.976),(.012,.033,.044),-.3)
    for j in range(4):
        bar("steel",(side*.69,1.799,.52+j*.042),(.153,.038,.017))
    for y in [-1.067,1.067]:
        for j in range(15):
            a=(j+1)*pi/16
            bar("ink",(side*.931,y+.459*cos(a),.411+.459*sin(a)),(.09,.038,.095),a)
join(bpy.data.objects["Pickup"])
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.abspath('models/atlas22.glb'),export_format='GLB',export_animations=False,export_yup=True,export_texcoords=False)
print('Triangles',sum(len(o.data.loop_triangles) for o in objects))
