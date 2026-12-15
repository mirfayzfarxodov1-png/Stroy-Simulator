"""From the repository root run blender -b --python-exit-code 1 -P tools/express_body.py"""
from pathlib import Path
import bpy
from math import radians

bpy.ops.wm.read_factory_settings(use_empty=True)

def paint(name, rgb, metal=.18, rough=.38):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=tuple((int(rgb[k:k+2],16)/255)**2.2 for k in (0,2,4))+(1,)
    shader.inputs['Metallic'].default_value=metal
    shader.inputs['Roughness'].default_value=rough
    return m

enamel=paint('porcelain','e4e6de')
rubber=paint('graphite','192737',.05,.6)
alloy=paint('anodized','96a7b1',.68,.27)
amber=paint('reflector','ff9b16')
cyan=paint('turquoise','097b80')
stop=paint('stop','ee3428')
pieces=[]
def part(m,x,y,z,w,h,d,r=.012,tilt=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x,-z,y))
    o=bpy.context.object
    o.data.materials.append(m)
    o.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.y=radians(tilt)
    if r:
        b=o.modifiers.new('Rolled edges','BEVEL')
        b.width=min(r,.4*min(w,h,d))
        b.segments=3 if r>.025 else 1
        bpy.ops.object.modifier_apply(modifier=b.name)
        o.modifiers.new('Panel normals','WEIGHTED_NORMAL')
        for poly in o.data.polygons: poly.use_smooth=True
        bpy.ops.object.modifier_apply(modifier='Panel normals')
    pieces.append(o)

def join(name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in pieces: o.select_set(True)
    bpy.context.view_layer.objects.active=pieces[0]
    bpy.ops.object.join()
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.context.object.name=name
    pieces.clear()

part(rubber,0,1.12,-1.13,1.8,.09,1.43)
part(enamel,0,2.18,-1.13,1.89,.146,1.51,.06)
part(enamel,0,1.65,-.456,1.77,1.02,.084)
part(alloy,0,2.1,-1.86,1.84,.075,.065)
for i in (-1,1):
    part(enamel,i*.879,1.64,-1.12,.094,1.02,1.435,.042)
    part(cyan,i*.93,1.42,-1.13,.018,.25,1.385)
    part(amber,i*.93,1.6,-1.13,.02,.054,1.385)
    for j in range(3):
        part(enamel,i*.945,1.42,-.68-j*.136,.015,.21,.069,0)
    for z in (-1.53,-.76):
        part(rubber,i*.61,2.29,z,.089,.094,.107)
        part(amber,i*.93,1.2,z,.027,.055,.104)
    part(rubber,i*.856,1.63,-1.85,.09,1.023,.071)
    part(stop,i*.855,1.984,-1.894,.067,.16,.023)
    part(amber,i*.855,1.86,-1.894,.067,.058,.023)
    part(alloy,i*.58,2.373,-1.13,.045,.064,1.395)
for z in (-1.53,-.76): part(alloy,0,2.34,z,1.756,.067,.067)
join('BoxBody')
part(rubber,0,1.64,-1.806,1.633,.98,.058)
for n in range(10):
    part(enamel,0,1.21+n*.092,-1.848,1.6,.084,.049)
part(cyan,0,1.55,-1.883,1.592,.225,.025)
for i in (-1,1):
    for j in range(3):
        part(amber,i*(.35+j*.16),1.55,-1.904,.084,.181,.021,0,i*32)
part(rubber,0,1.25,-1.91,.4,.098,.077)
part(alloy,0,1.25,-1.96,.29,.034,.053)
# Roller origin at the upper frame.
bpy.context.scene.cursor.location=(0,1.806,2.1)
join('Roller')
bpy.ops.export_scene.gltf(filepath=str(Path('models/express.glb').resolve()),export_format='GLB',export_yup=True,export_animations=False)
