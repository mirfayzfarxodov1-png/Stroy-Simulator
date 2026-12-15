"""Render the menu artwork from the game's own GLBs. Blender 4.3."""
import bpy as b, math, os
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=int(os.getenv('SAMPLES','40'))
scene.cycles.max_bounces=4
scene.cycles.use_denoising=False
scene.render.resolution_x=1680
scene.render.resolution_y=960
scene.render.resolution_percentage=int(os.getenv('SCALE','100'))
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=94
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.world=b.data.worlds.new('Blue hour')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.08,.14,.22,1)
def material(name,rgb,metal=0,rough=.44,power=0):
    m=b.data.materials.new(name)
    m.use_nodes=True
    sh=m.node_tree.nodes.get('Principled BSDF')
    sh.inputs['Base Color'].default_value=(*rgb,1)
    sh.inputs['Metallic'].default_value=metal
    sh.inputs['Roughness'].default_value=rough
    if power:
        sh.inputs['Emission Color'].default_value=(*rgb,1)
        sh.inputs['Emission Strength'].default_value=power
    return m
def load(name,loc,rot):
    b.ops.import_scene.gltf(filepath=os.path.abspath('models/'+name+'.glb'))
    for obj in b.context.selected_objects:
        if obj.parent is None:
            obj.location+=Vector(loc)
            obj.rotation_euler.z+=rot
load('atlas22',(0,0,0),0)
load('foreman',(-2,-1.1,0),.48)
for o in b.data.objects:
    if o.name.startswith('Arm') and o.type=='EMPTY':print('ARM',o.name,o.rotation_euler)
def box(m,loc,dims,angle=0):
    b.ops.mesh.primitive_cube_add(size=1,location=loc)
    obj=b.context.object
    obj.dimensions=dims
    obj.rotation_euler.z=angle
    obj.data.materials.append(m)
    return obj
def light(loc,target,rgb,w,size):
    b.ops.object.light_add(type='AREA',location=loc)
    o=b.context.object
    o.data.color=rgb
    o.data.energy=w
    o.data.shape='DISK'
    o.data.size=size
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def camera(loc,target,lens):
    b.ops.object.camera_add(location=loc)
    cam=b.context.object
    scene.camera=cam
    cam.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=lens
def text(word,loc,size,m):
    b.ops.object.text_add(location=loc,rotation=(math.pi/2,0,0))
    o=b.context.object
    o.data.body=word
    o.data.align_x='CENTER'
    o.data.size=size
    o.data.extrude=.012
    o.data.materials.append(m)
    font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    if os.path.exists(font):o.data.font=b.data.fonts.load(font)
floor=material('Asphalt',(.043,.058,.073),.32,.24)
nt=floor.node_tree
noise=nt.nodes.new('ShaderNodeTexNoise')
noise.inputs['Scale'].default_value=340
bump=nt.nodes.new('ShaderNodeBump')
bump.inputs['Strength'].default_value=.34
bump.inputs['Distance'].default_value=.014
nt.links.new(noise.outputs['Fac'],bump.inputs['Height'])
nt.links.new(bump.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
paint=material('Line',(.93,.35,.033),.22)
metal=material('Panel',(.043,.074,.097),.52)
frame=material('Frame',(.012,.023,.028),.42)
letter=material('Mark',(.88,.85,.72))
warm=material('Work light',(1,.36,.075),power=6)
cool=material('Strip',(.36,.87,1),power=5)
box(floor,(0,0,-.05),(42,42,.1))
box(metal,(0,5,3),(40,.1,7))
for i in range(-4,5):
    x=i*5
    box(frame,(x+2.45,4.7,3),(.32,.5,7))
    box(paint,(x+2.45,4.69,.76),(.34,.54,1.52))
    box(warm,(x+2.45,4.39,2.74),(.056,.07,2.2))
    box(frame,(x,4.65,4.08),(4.75,.36,.26))
    box(cool,(x,4.44,4.04),(3.45,.09,.05))
    for j in range(23):
        box(metal,(x,4.8,.085+.17*j),(4.6,.12,.16))
    text('%02d'%(i+5),(x,4.7,1.45),1.95,letter)
    for j in range(8):box(paint,(x-2.22,4-j*1.4,.001),(.075,1.3,.002))
for x in [-1.44,1.44]:
    box(paint,(x,-1,.003),(.052,7,.004))
    for j in range(13):
        box(paint,(x*1.18,-4.23+j*.38,.002),(.22,.085,.003),-.6)
for x in [-.66,.66]:
    box(cool,(x,-1.884,1),(.32,.025,.057))
    light((x,-2,1),(x,-3,0),(.63,.89,1),42,.38)
for i in range(9):box(warm,(-.56+i*.14,-.97,1.931),(.1,.065,.053))
box(frame,(0,-.94,1.92),(1.34,.1,.08))
for x in [-3.8,-3.03,-2.25]:
    for j in range(5):box(paint,(x,1.1,j*.21+.1),(.74,.7,.18))
light((-2,-3,6),(0,0,.7),(.81,.91,1),590,5)
light((2,3,3),(.3,0,1),(1,.35,.07),850,3)
light((-4,.3,2),(-1,0,1),(.16,.77,1),390,2.8)
light((5,-3,4),(0,0,.5),(.6,.78,1),440,4)
light((0,3,4),(0,5,2),(.34,.6,.75),160,4)
camera((5.3,-6.1,2.05),(-1.09,-.53,1.10),44)
scene.render.filepath=os.path.abspath('bay22.jpg')
b.ops.render.render(write_still=True)
for o in list(scene.objects):
    if o.name.startswith(('Pickup','Wheel','WorkerRig')) or (o.type=='MESH' and o.parent is None and o.location.z>1.9 and o.location.y<0):
        o.hide_render=True
        for m in o.children_recursive:m.hide_render=True
scene.render.resolution_percentage=100
scene.render.resolution_x=760
scene.render.resolution_y=450
scene.cycles.samples=20
load('arava',(0,0,0),0)
camera((3,-4,2.05),(0,0,.46),47)
scene.render.filepath=os.path.abspath('cart22.jpg')
b.ops.render.render(write_still=True)
for o in scene.objects:
    if o.name.startswith(('Cart','Wheel')):o.hide_render=True
load('desktop',(0,0,0),0)
camera((1.6,-2,1.18),(-.05,0,.34),49)
scene.render.filepath=os.path.abspath('desk22.jpg')
b.ops.render.render(write_still=True)
