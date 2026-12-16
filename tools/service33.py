"""Build the articulated service sedan and the tow rig in Blender 4.3."""
from pathlib import Path
import bmesh
base=Path('tools/sedan29.py').read_text()
exec(base.split("join('Pickup')")[0].replace("N=56","N=84").replace("vertices=48","vertices=64"))
# Split the paint and glass skins on common seam planes. Keep the double-sided
# inner panels in the same local space as each hinge.
buckets={k:[] for k in ('Pickup','DoorL','DoorR','Hood','Boot')}
for o in parts:
 if len(o.data.polygons)<5:continue
 if o==body or (o.data.materials[0]==mats['glass'] and o.dimensions.x>1):
  bm=bmesh.new();bm.from_mesh(o.data)
  for axis,values in enumerate([[-.58,.58],[-1.96,-1.045,-.738,.202,1.626,2.024],[.315,.812,1.36]]):
   for value in values:
    point=[0]*3;point[axis]=value;norm=[0]*3;norm[axis]=1
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=point,plane_no=norm,dist=.00001)
  bm.to_mesh(o.data);bm.free()
  groups={}
  for f in o.data.polygons:
   x,d,y=f.center;z=-d
   if abs(f.normal.z)>.99 and (y<.215 or .88<y<.89):continue
   key='Pickup'
   if abs(x)>.58 and -.202<z<.738 and .315<y<1.36:key='DoorL' if x>0 else 'DoorR'
   elif abs(x)<.58 and 1.045<z<1.96 and y>.812:key='Hood'
   elif abs(x)<.58 and -2.024<z< -1.626 and y>.812:key='Boot'
   groups.setdefault(key,[]).append(tuple(f.vertices))
  for key,faces in groups.items():
   ids=sorted(set(i for f in faces for i in f));mapping={j:i for i,j in enumerate(ids)}
   mesh=bpy.data.meshes.new(key);mesh.from_pydata([o.data.vertices[i].co for i in ids],[],[tuple(mapping[i] for i in f) for f in faces])
   mesh.materials.append(o.data.materials[0])
   for f in mesh.polygons:f.use_smooth=True
   panel=bpy.data.objects.new(key,mesh);bpy.context.collection.objects.link(panel)
   buckets[key].append(panel)
  bpy.data.objects.remove(o,do_unlink=True)
 else:
  x,d,y=o.location
  key='Pickup'
  if abs(x)>.9 and -.2< -d<.74 and y>.76:key='DoorL' if x>0 else 'DoorR'
  buckets[key].append(o)
parts=buckets['Pickup']
pad('trim',0,.318,0,1.7,.09,1.65)
pad('trim',0,.78,.682,1.51,.26,.32,.066)
pad('trim',0,.507,-.772,1.48,.357,.42,.08)
for k in [-1,1]:
 pad('trim',.41*k,.5,.04,.55,.19,.49,.08)
 pad('trim',.41*k,.78,-.134,.53,.59,.153,.07)
 pad('trim',.41*k,1.119,-.16,.306,.186,.115,.045)
 for i in range(5):pad('rim',k*.41,.661+i*.047,-.052,.368,.005,.006,0)
pad('trim',0,.666,1.495,1.19,.154,.96,.042)
pad('rim',0,.768,1.434,.577,.095,.552,.03)
for n in range(8):pad('trim',0,.82,1.225+n*.056,.466,.022,.022,.006)
pad('trim',.433,.75,1.461,.218,.143,.32)
pad('stop',.435,.827,1.52,.115,.025,.06)
pad('amber',-.41,.77,1.46,.177,.067,.257)
pad('trim',0,.62,-1.824,1.23,.185,.48)
pad('amber',0,.751,-1.84,.58,.088,.251)
pad('trim',0,.803,-1.84,.596,.028,.061)
join('Pickup')
for key,origin in [('Hood',(0,-1.045,.942)),('Boot',(0,1.626,.951)),('DoorL',(.89,-.738,.777)),('DoorR',(-.89,-.738,.777))]:
 parts=buckets[key]
 if key.startswith('Door'):
  k=1 if key=='DoorL' else -1
  pad('trim',k*.883,.615,.255,.043,.511,.874,.02)
  pad('rim',k*.853,.763,.364,.037,.031,.21)
  line('rim',.009,[(k*.866,.937,-.19),(k*.884,.941,.306),(k*.839,.934,.731)])
 else:
  pad('trim',0,.851,1.485 if key=='Hood' else -1.801,1.12,.033,.748 if key=='Hood' else .313)
 join(key,origin)
exec(base[base.index('for n in range(4):'):].split('bpy.ops.export_scene')[0].replace('vertices=40','vertices=64').replace('major_segments=40,minor_segments=8','major_segments=64,minor_segments=12'))
def export(key):
 bpy.ops.export_scene.gltf(filepath=os.path.abspath('models/'+key+'.glb'),export_format='GLB',export_cameras=False,export_lights=False)
export('service33')
# Tow33.jpg inspired compact recovery cab. Bed and axles animate independently.
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
pad('trim',0,.591,.14,1.59,.28,6.76,.084)
pad('amber',0,1.191,2.6,2.07,1.04,1.81,.157)
pad('glass',0,2.015,2.59,1.99,.86,1.681,.191)
pad('amber',0,2.451,2.56,2.079,.191,1.799,.09)
pad('trim',0,.54,3.486,2.083,.382,.31,.077)
pad('trim',0,.955,3.477,1.346,.407,.124,.05)
pad('plate',0,.487,3.65,.52,.119,.014,.005)
pad('trim',0,2.61,2.56,1.37,.132,.346,.05)
for j in range(4):pad('rim',0,.832+.08*j,3.549,1.146,.025,.024,.007)
for k in [-1,1]:
 pad('lamp',k*.843,1.084,3.455,.289,.245,.139,.051)
 pad('amber',k*.433,2.714,2.56,.465,.143,.362,.066)
 pad('amber',k*.994,1.985,2.08,.065,.884,.203)
 line('amber',.046,[(k*.899,1.582,3.366),(k*.898,2.009,3.402),(k*.868,2.433,3.276)])
 line('trim',.021,[(k*1.012,1.601,3.155),(k*1.203,1.751,3.248),(k*1.236,2.034,3.262)])
 pad('trim',k*1.227,1.993,3.252,.197,.353,.139,.048)
 pad('rim',k*1.227,1.993,3.182,.149,.278,.02)
 pad('trim',k*1.038,1.449,2.113,.052,.067,.241)
 pad('amber',k*.941,1.647,1.456,.134,1.702,.165)
 pad('trim',k*.963,.527,.412,.231,.436,1.47,.064)
 for j in range(2):pad('amber',k*1.089,.44+j*.178,.412,.037,.055,1.58)
pad('amber',0,2.442,1.456,1.952,.135,.165)
pad('stop',0,1.174,1.354,.818,.311,.35,.064)
for i in range(8):pad('rim',.046*(i-3.5),1.182,1.18,.036,.245,.184)
join('Recovery')
pad('trim',0,.914,-1.024,2.23,.158,4.85,.045)
for k in [-1,1]:
 pad('amber',k*1.104,.927,-1.024,.072,.137,4.842)
 for j in range(19):
  pad('trim',k*1.145,.933,-3.275+.25*j,.019,.148,.087,0).rotation_euler.x=-.42
 pad('stop',k*.865,.912,-3.455,.328,.078,.034)
 line('rim',.027,[(k*1.078,.991,-3.253),(k*1.078,1.113,-3.149),(k*1.078,1.113,1.189),(k*1.078,.991,1.302)])
join('Deck',(0,1.024,.914))
for j,z in enumerate([2.61,-1.423,-2.443]):
 for k in [-1,1]:
  for m,r,x,d in [('rubber',.41,.896,.283),('rim',.258,1.039,.041),('trim',.189,1.062,.026),('rim',.087,1.078,.034)]:
   bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=r,depth=d,location=(k*x,-z,.411),rotation=(0,pi/2,0));o=add(m)
   for poly in o.data.polygons:poly.use_smooth=len(poly.vertices)==4
  for n in range(8):
   a=n*pi/4
   pad('rim',k*1.078,.411+.151*cos(a),z+.151*sin(a),.034,.039,.039,0)
 join('Axle'+str(j),(0,-z,.411))
export('recovery33')
