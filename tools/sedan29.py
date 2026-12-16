"""Orzu S. Blender 4.3, metres. Run from the repository root."""
import bpy, math, os
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
for key,h,m,r in [('coral','21689b',.54,.24),('glass','203749',.46,.13),('trim','18212d',.23,.27),('rubber','151922',0,.86),('rim','c5d2dc',.73,.25),('lamp','ebffff',.08,.15),('stop','ff3420',.12,.2),('amber','ffac34',.18,.26),('plate','efece2',.11,.43)]:
 mat=bpy.data.materials.new(key);mats[key]=mat
 mat.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(h))+(1,)
 mat.metallic=m;mat.roughness=r
parts=[]
def add(m):
 o=bpy.context.object;o.data.materials.append(mats[m]);parts.append(o);return o
def pad(m,x,y,z,w,h,d,r=.015):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
 o=add(m);o.scale=(w,d,h)
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  b=o.modifiers.new('Fold','BEVEL');b.width=r;b.segments=3;b.harden_normals=True
  bpy.ops.object.modifier_apply(modifier=b.name)
 return o
def line(m,r,pts):
 c=bpy.data.curves.new('Sweep','CURVE');c.dimensions='3D';c.bevel_depth=r;c.use_fill_caps=True;c.bevel_resolution=1;c.resolution_u=3
 s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
 for b,(x,y,z) in zip(s.bezier_points,pts):
  b.co=(x,-z,y);b.handle_left_type=b.handle_right_type='AUTO'
 o=bpy.data.objects.new(m,c);bpy.context.collection.objects.link(o)
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 bpy.ops.object.convert(target='MESH');add(m);bpy.ops.object.shade_smooth()
def hull(m,rings,exp):
 # Horizontal superellipses with rounded shoulders and changing overhang.
 verts=[];faces=[];N=80
 for y,w,back,nose in rings:
  for j in range(N):
   a=2*pi*j/N
   def curve(q):return math.copysign(abs(q)**exp,q)
   verts.append((w*curve(cos(a)),-(nose+back)/2+curve(sin(a))*(nose-back)/2,y))
 for i in range(1,len(rings)):
  for k in range(N):
   a=N*i+k;b=N*i+(k+1)%N
   faces.append((a-N,b-N,b,a))
 faces += [tuple(reversed(range(N))),tuple(range(len(verts)-N,len(verts)))]
 geo=bpy.data.meshes.new(m);geo.from_pydata(verts,[],faces)
 o=bpy.data.objects.new(m,geo);bpy.context.collection.objects.link(o)
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 add(m);bpy.ops.object.shade_smooth()
 # Preserve end caps and round the silhouette between cross-sections.
 sub=o.modifiers.new('Coachwork','SUBSURF');sub.levels=1
 bpy.ops.object.modifier_apply(modifier=sub.name)
 return o
def join(name,origin=(0,0,0)):
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join()
 bpy.context.scene.cursor.location=origin;bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
 bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
 bpy.context.object.name=name;parts.clear()
body=hull('coral',[(.212,.77,-1.99,2.01),(.24,.86,-2.066,2.09),(.32,.91,-2.086,2.13),(.46,.936,-2.116,2.141),(.59,.94,-2.108,2.125),(.72,.954,-2.08,2.093),(.775,.95,-2.079,2.056),(.82,.932,-2.06,1.965),(.877,.897,-2.022,1.66),(.934,.842,-1.934,1.064),(.96,.786,-1.67,.85)],.335)
for z in [-1.235,1.235]:
 bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.436,depth=2.5,location=(0,-z,.389),rotation=(0,pi/2,0))
 cut=bpy.context.object;bpy.context.view_layer.objects.active=body
 mod=body.modifiers.new('Wheel well','BOOLEAN');mod.operation='DIFFERENCE';mod.object=cut
 bpy.ops.object.modifier_apply(modifier=mod.name);bpy.data.objects.remove(cut,do_unlink=True)
hull('glass',[(.885,.884,-1.63,1.08),(.96,.87,-1.55,1.024),(1.18,.806,-1.197,.688),(1.372,.732,-.81,.312),(1.416,.711,-.711,.211)],.44)
hull('coral',[(1.365,.737,-.85,.31),(1.406,.722,-.788,.265),(1.438,.677,-.64,.158),(1.46,.524,-.527,.092),(1.468,.32,-.448,-.021)],.46)
pad('trim',0,.442,2.081,1.215,.286,.136,.067)
pad('rim',0,.723,2.105,.091,.061,.032)
for k in (-1,1):
 line('trim',.041,[(k*.637,.321,2.042),(k*.745,.367,1.984),(k*.826,.462,1.903)])
 line('lamp',.01,[(k*.642,.317,2.082),(k*.745,.367,2.023),(k*.84,.462,1.941)])
 line('trim',.005,[(k*.055,.785,-2.076),(k*.584,.803,-2.021),(k*.705,.831,-1.961)])
 line('rim',.009,[(0,.291,-2.126),(k*.521,.295,-2.13),(k*.703,.333,-2.082)])
pad('trim',0,.338,-2.042,1.45,.207,.18,.089)
for j in range(5):pad('rim',0,.348+j*.046,2.148,1.065-.037*j,.009,.01,0)
for z,y in [(2.16,.476),(-2.122,.606)]:
 pad('plate',0,y,z,.437,.107,.015,.007)
 for j in range(7):pad('trim',.048*(j-3),y,z+math.copysign(.009,z),.022,.056,.004,0)
for k in [-1,1]:
 def sweep(m,r,pts):line(m,r,[(k*x,y,z) for x,y,z in pts])
 for z in [-1.235,1.235]:
  sweep('coral',.017,[(.916-.024*cos(a),.39+.454*sin(a),z+.454*cos(a)) for a in [pi*j/12 for j in range(13)]])
 sweep('trim',.027,[(.876,.262,-.799),(.914,.245,0),(.876,.262,.799)])
 sweep('rim',.009,[(.901,.305,-.76),(.937,.285,0),(.901,.305,.76)])
 sweep('coral',.036,[(.786,.915,.911),(.747,1.201,.542),(.641,1.366,.201)])
 sweep('coral',.054,[(.773,.909,-1.375),(.759,1.134,-1.113),(.638,1.347,-.693)])
 sweep('trim',.043,[(.876,.921,-.236),(.808,1.19,-.251),(.729,1.378,-.277)])
 sweep('rim',.009,[(.768,.95,-1.37),(.872,.946,-.67),(.88,.944,.18),(.805,.927,.88)])
 sweep('trim',.004,[(.883,.938,-.236),(.955,.749,-.234),(.94,.468,-.237),(.915,.308,-.252)])
 sweep('coral',.011,[(.474,.933,.989),(.532,.899,1.349),(.611,.781,1.917)])
 for z in [-.605,.054]:pad('rim',k*.94,.811,z,.032,.031,.167)
 pad('trim',k*.937,1.028,.669,.195,.05,.063)
 pad('coral',k*1.018,1.078,.672,.218,.117,.153,.052)
 pad('glass',k*1.018,1.077,.601,.176,.079,.025)
 for z in [-1,1]:
  rear=z<0
  points=[(.04,.735,-2.084),(.51,.735,-2.064),(.765,.75,-1.93),(.911,.792,-1.66)] if rear else [(.322,.699,2.102),(.613,.735,2.057),(.796,.76,1.912),(.902,.775,1.675)]
  sweep('trim',.057,points)
  sweep('stop' if rear else 'lamp',.019,[(x+.025,y+.025,p+z*.054) for x,y,p in points])
  sweep('stop' if rear else 'lamp',.01,[(x+.025,y-.013,p+z*.054) for x,y,p in points[1:]])
 pad('rim',k*.576,.318,-2.13,.154,.067,.054,.023)
 pad('trim',k*.576,.317,-2.159,.129,.043,.012)
# Floating deck lip, inset reflector, rear glazing filaments and bumper trim.
line('coral',.026,[(-.76,.883,-1.84),(-.41,.932,-1.988),(0,.937,-2.005),(.41,.932,-1.988),(.76,.883,-1.84)])
pad('trim',0,.742,-2.095,1.055,.112,.06,.029)
pad('stop',0,.772,-2.129,1.014,.014,.019,.006)
pad('stop',0,1.356,-.892,.407,.022,.027,.008)
for k in (-1,1):
 line('trim',.018,[(k*.06,.239,-2.096),(k*.57,.252,-2.104),(k*.784,.314,-2.003)])
 pad('stop',.71*k,.405,-2.04,.141,.024,.03,.009)
 line('rim',.012,[(k*.886,.21,-1.21),(k*.92,.202,0),(k*.886,.21,1.21)])
 for j in range(3):pad('trim',k*(.12+j*.129),.228,-2.092,.022,.061,.134,.008)
join('Pickup')
for n in range(4):
 k=(-1)**n;x=.786*k;z=1.235 if n<2 else -1.235
 for m,r,d,offset in [('rubber',.386,.249,0),('rim',.277,.019,.129),('trim',.25,.016,.143),('rim',.07,.043,.167)]:
  bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=d,location=(x+k*offset,-z,.39),rotation=(0,pi/2,0))
  o=add(m)
  for poly in o.data.polygons:poly.use_smooth=len(poly.vertices)==4
 for j in range(10):
  a=j*pi/5
  pad('rim',k*.95,.39+.153*sin(a),z+.153*cos(a),.023,.033,.199,0).rotation_euler.x=-a
 bpy.ops.mesh.primitive_torus_add(major_radius=.332,minor_radius=.052,major_segments=60,minor_segments=12,location=(k*.866,-z,.39),rotation=(0,pi/2,0))
 add('rubber');bpy.ops.object.shade_smooth()
 join('Wheel'+str(n),(x,-z,.39))
bpy.ops.export_scene.gltf(filepath=os.path.abspath('models/sedan29.glb'),export_format='GLB',export_cameras=False,export_lights=False)
