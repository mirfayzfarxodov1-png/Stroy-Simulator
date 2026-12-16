"""Build the Van28.jpg concept in Blender, local +Z forward after GLB export."""
import bpy,math,os
from math import pi, sin, cos
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
for key,hexcol,metal,rough in [
 ('coral','ec640d',.48,.26),('graphite','242933',.27,.35),('glass','244053',.55,.12),
 ('silver','b8cad4',.76,.23),('rubber','17191d',.02,.9),('stripe','ffdf9b',.1,.53),
 ('lamp','edffff',.18,.12),('stop','ed2610',.12,.26),('amber','ff9a1a',.18,.26)]:
 m=bpy.data.materials.new(key)
 m.diffuse_color=tuple((c/255)**2.2 for c in bytes.fromhex(hexcol))+(1,)
 m.metallic=metal;m.roughness=rough;mats[key]=m
parts=[]
def add(key,smooth=False):
 o=bpy.context.object
 o.data.materials.append(mats[key])
 if smooth:bpy.ops.object.shade_smooth()
 parts.append(o)
 return o
def pad(m,x,y,z,w,h,d,r=.012,angle=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
 o=add(m);o.scale=(w,d,h)
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  b=o.modifiers.new('Rolled','BEVEL');b.width=r;b.segments=3;b.harden_normals=True
  bpy.ops.object.modifier_apply(modifier=b.name)
 o.rotation_euler.x=angle
def shell(name,profile):
 vs=[];faces=[]
 for y,w,rear,front,r in profile:
  for sx,sz in [(1,1),(-1,1),(-1,-1),(1,-1)]:
   for j in range(10):
    a=j*pi/18
    if sx!=sz:a=pi/2-a
    vs.append((sx*(w-r+r*cos(a)),-((front if sz>0 else rear)+sz*r*(sin(a)-1)),y))
 for i in range(1,len(profile)):
  for j in range(40):
   a=i*40+j;b=i*40+(j+1)%40
   faces.append((a-40,b-40,b,a))
 faces.extend([tuple(reversed(range(40))),tuple(range(len(vs)-40,len(vs)))])
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(vs,[],faces)
 o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o)
 mesh.materials.append(mats[name]);parts.append(o)
 for poly in mesh.polygons:poly.use_smooth=len(poly.vertices)==4
def join(name,origin=(0,0,0)):
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0]
 bpy.ops.object.join()
 bpy.context.scene.cursor.location=origin
 bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
 bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
 bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 bpy.context.object.name=name;parts.clear()
shell('coral',[(.34,.81,-1.87,1.78,.17),(.46,.93,-1.96,1.95,.23),(.87,.96,-1.98,1.97,.28),(1.02,.934,-1.97,1.92,.29),(1.115,.9,-1.96,1.52,.19),(1.15,.875,-1.94,1.01,.14)])
shell('glass',[(1.093,.902,-.43,1.208,.104),(1.21,.889,-.42,1.123,.1),(1.78,.805,-.39,.567,.155),(1.854,.785,-.39,.435,.163)])
shell('coral',[(.92,.902,-1.96,-.248,.156),(1.144,.895,-1.958,-.24,.156),(1.635,.855,-1.939,-.27,.181),(1.801,.829,-1.91,-.298,.203),(1.87,.789,-1.84,-.35,.218),(1.895,.705,-1.79,-.399,.215)])
pad('graphite',0,1.853,-.627,1.57,.139,2.353,.068)
pad('graphite',0,.404,1.908,1.74,.214,.189,.087)
pad('graphite',0,.82,1.958,1.689,.156,.052,.025)
pad('graphite',0,.48,-1.957,1.81,.197,.139,.061)
for j in range(4):pad('silver',0,.387+j*.037,2.005,1.07,.01,.015,0)
for z in [2.002,-1.996]:
 pad('stripe',0,.633,z,.49,.125,.021,.008)
 for x in [-.14,-.07,0,.07,.14]:pad('graphite',x,.636,z*1.006,.031,.06,.005,0)
for x in [-.67,.67]:
 for z in [-1.45,.09]:pad('graphite',x,1.947,z,.088,.132,.133)
 pad('graphite',x,2.014,-.66,.065,.062,2.01,.03)
for z in [-1.515,.2]:pad('graphite',0,2.014,z,1.38,.065,.074,.028)
for k in [-1,1]:
 pad('rubber',k*.906,.348,0,.125,.115,1.69,.048)
 for z in [1.067,-1.067]:
  # One swept moulding per wheel arch in place of separate rectangular tabs.
  verts=[];faces=[]
  for i in range(33):
   a=pi*i/32
   for j in range(8):
    angle=j*pi/4
    rad=.458+.047*cos(angle)
    verts.append((k*(.956+.059*sin(angle)),-z-rad*cos(a),.411+rad*sin(a)))
   if i:
    for j in range(8):
     u=i*8+j;v=i*8+(j+1)%8
     faces.append((u-8,v-8,v,u))
  mesh=bpy.data.meshes.new("Arch");mesh.from_pydata(verts,[],faces)
  o=bpy.data.objects.new("Arch",mesh);bpy.context.collection.objects.link(o)
  parts.append(o);mesh.materials.append(mats['graphite'])
  for face in mesh.polygons:face.use_smooth=True
 for j in range(2):
  pad('stripe',k*.956,.51+j*.079,0,.013,.05,1.23,0)
  pad('lamp',k*.596,.787+j*.078,1.989,.39,.036,.018,.008)
  pad('stop',k*.744,.83+j*.222,-1.973,.17,.195,.046,.018)
 pad('amber',k*.745,1.241,-1.972,.164,.078,.035)
 pad('glass',k*.365,1.445,-1.926,.672,.428,.099,.049,-.049)
 pad('graphite',k*.397,1.045,-1.986,.193,.051,.037)
 pad('graphite',k*.938,1.035,-.184,.185,.051,.045)
 pad('graphite',k*.932,1.245,.807,.206,.052,.091)
 pad('graphite',k*1.053,1.321,.805,.221,.15,.129,.054)
 pad('silver',k*1.053,1.32,.737,.187,.115,.012)
 pad('graphite',k*.891,1.466,-.31,.028,.668,.053)
pad('graphite',0,1.141,-1.983,.018,1.014,.019,0)
pad('stop',0,1.747,-1.957,.594,.046,.026)
join('Pickup')
for n in range(4):
 k=(-1)**n; x=k*.843; z=1.067 if n<2 else -1.067
 for m,r,d,off in [('rubber',.411,.277,0),('silver',.278,.025,.143),('graphite',.233,.028,.153),('silver',.079,.036,.165)]:
  bpy.ops.mesh.primitive_cylinder_add(vertices=36,radius=r,depth=d,location=(x+k*off,-z,.411),rotation=(0,pi/2,0))
  o=add(m)
  for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 for j in range(10):
  a=j*pi/5
  pad('silver',k*1.016,.411+.139*sin(a),z+.139*cos(a),.027,.033,.204,0,-a)
 bpy.ops.mesh.primitive_torus_add(major_radius=.355,minor_radius=.052,major_segments=36,minor_segments=8,location=(k*.947,-z,.411),rotation=(0,pi/2,0))
 add('rubber',True)
 join('Wheel'+str(n),(x,-z,.411))
bpy.ops.export_scene.gltf(filepath=os.path.abspath('models/van28.glb'),export_format='GLB',export_yup=True,export_cameras=False,export_lights=False)
