import bpy as b,bmesh,os,sys,math
from mathutils import Vector, Matrix
from math import sin,cos,pi
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
out=os.path.abspath('game/models')
mats={}
for name,h in dict(ink='1b2538',coal='2a3441',tire='202334',rubber='394155',ivory='fff0cb',milk='fffbf1',gold='ffae09',lemon='ffdb3b',red='d52d28',coral='ff5030',teal='02796f',mint='21b8a7',steel='9aabb6',silver='dee8e7',glass='164765',sky='65bbca',oak='b76027',pine='e79543',honey='ffb659',tan='e89a64',skin='ffb479',cheek='ee7652',hair='492622',blue='1351ae',denim='0b3977',brass='d19135',leather='673622').items():
 c=tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
 m=b.data.materials.new(name);m.diffuse_color=c;m.use_nodes=True
 bs=m.node_tree.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=c
 bs.inputs['Metallic'].default_value=.53 if name in ['silver','steel','brass'] else .05
 bs.inputs['Roughness'].default_value=.22 if name in ['glass','gold','red','silver'] else .53
 mats[name]=m
parts={}
parents={}
def vec(v):return Vector((v[0],-v[2],v[1]))
def part(name,x=0,y=0,z=0):
 global bm,org
 org=vec((x,y,z));bm=bmesh.new();parts[name]=(bm,org)
def shape(c,x,y,z,w,h,d,kind='box',r=0,rot=0,n=14):
 temp=bmesh.new()
 if kind=='box':
  bmesh.ops.create_cube(temp,size=1)
  bmesh.ops.scale(temp,vec=(w,d,h),verts=list(temp.verts))
  if r:bmesh.ops.bevel(temp,geom=list(temp.edges),offset=min(r,min(w,d,h)*.46),segments=2,affect='EDGES')
 elif kind=='oval':
  bmesh.ops.create_uvsphere(temp,u_segments=n,v_segments=9,radius=.5)
  bmesh.ops.scale(temp,vec=(w,d,h),verts=list(temp.verts))
 else:
  bmesh.ops.create_cone(temp,cap_ends=True,cap_tris=False,segments=n,radius1=w/2,radius2=w/2,depth=h)
  if kind!='y':bmesh.ops.rotate(temp,cent=(0,0,0),matrix=Matrix.Rotation(pi/2,3,'Y' if kind=='x' else 'X'),verts=list(temp.verts))
 mat=Matrix.Rotation(rot,3,'Y') if type(rot)!=tuple else Matrix.Rotation(rot[0],3,rot[1])
 vs={v:bm.verts.new(mat@v.co+vec((x,y,z))-org) for v in temp.verts}
 for f in temp.faces:
  face=bm.faces.new([vs[v] for v in f.verts]);face.material_index=list(mats).index(c);face.smooth=kind=='oval' or (kind!='box' and len(f.verts)==4)
 temp.free()
B=shape
def E(c,x,y,z,w,h,d,r=0,n=14):shape(c,x,y,z,w,h,d,'oval',0,r,n)
def C(c,x,y,z,w,h,k='y',n=16,rot=0):shape(c,x,y,z,w,h,0,k,0,rot,n)
def R(c,x,y,z,w,h,d,r=.035,rot=0):B(c,x,y,z,w,h,d,'box',r,rot)
def finish(name):
 for key,(a,pos) in parts.items():
  ma=b.data.meshes.new(key)
  for m in mats.values():ma.materials.append(m)
  a.normal_update();a.to_mesh(ma);a.free()
  ob=b.data.objects.new(key,ma);scene.collection.objects.link(ob);ob.location=pos
 for child,parent in parents.items():
  ob=b.data.objects[child];ob.parent=b.data.objects[parent];ob.location=parts[child][1]-parts[parent][1]
 if name=='glove':
  scene.frame_start=1;scene.frame_end=25
  for k in parents:
   ob=b.data.objects[k]
   for frame,f in [(1,0),(5,.16),(11,1),(15,1),(21,.16),(25,0)]:
    ob.rotation_euler.x=-f*(.62 if 'Thumb' in k else 1.33 if k.endswith('2') else 1.03)
    ob.keyframe_insert(data_path='rotation_euler',frame=frame)
 b.ops.export_scene.gltf(filepath=out+'/'+name+'.glb',export_format='GLB',export_texcoords=False,export_yup=True,export_animations=name=='glove',export_animation_mode='SCENE')
 b.ops.object.select_all(action='SELECT');b.ops.object.delete();parts.clear();parents.clear()

for j in [-1,1]:
 part('LegL' if j<0 else 'LegR',.185*j,.65,0)
 R('ink',.185*j,.091,.068,.351,.161,.52,.065)
 R('leather',.185*j,.176,.071,.345,.199,.485,.082)
 R('oak',.185*j,.227,.16,.192,.05,.142,.023)
 R('teal',.182*j,.431,0,.347,.484,.351,.073)
 R('mint',.185*j,.301,.009,.345,.061,.369,.026)
part('Torso')
E('ivory',0,1.02,0,.935,.734,.629)
R('teal',0,.788,.019,.796,.471,.575,.15)
R('teal',0,1.029,.291,.514,.307,.085,.04)
for j in [-1,1]:
 R('teal',j*.24,1.164,.23,.102,.372,.112,.04,-j*.26)
 C('brass',j*.192,1.102,.35,.068,.034,'z',12)
R('mint',0,.965,.344,.306,.144,.054,.022)
R('leather',0,.731,0,.889,.132,.614,.052)
R('brass',0,.734,.325,.186,.128,.059,.02)
R('hair',0,.734,.359,.109,.069,.011,.004)
R('oak',-.366,.668,.289,.199,.255,.15,.035)
R('leather',-.365,.755,.369,.216,.109,.045)
C('brass',-.368,.75,.396,.035,.02,'z')
R('gold',.37,.69,.3,.157,.151,.135)
C('ink',.37,.69,.381,.093,.022,'z')
part('Head',0,1.35,0)
E('hair',0,1.674,-.081,1.043,.993,.907,n=22)
E('skin',0,1.62,.052,1.031,.915,.945,n=24)
for j in [-1,1]:
 E('tan',j*.512,1.606,0,.19,.269,.18)
 E('cheek',j*.544,1.61,.077,.078,.139,.066)
 E('hair',j*.455,1.758,.153,.118,.313,.158,j*.24)
 k='EyeL' if j<0 else 'EyeR';part(k,j*.183,1.698,.477);parents[k]='Head'
 E('milk',j*.183,1.698,.477,.139,.175,.061)
 E('hair',j*.184,1.691,.503,.093,.141,.033)
 E('ink',j*.181,1.685,.52,.067,.101,.017)
 E('milk',j*.182-.015,1.723,.531,.026,.033,.012)
 k='BrowL' if j<0 else 'BrowR';part(k,j*.191,1.825,.449);parents[k]='Head'
 E('hair',j*.191,1.825,.449,.203,.061,.055,j*.08)
 bm,org=parts['Head']
 E('cheek',j*.297,1.549,.431,.139,.057,.025,j*.18)
 E('hair',j*.099,1.489,.521,.257,.117,.111,-j*.256)
 E('hair',j*.223,1.515,.495,.119,.067,.07,-j*.57)
part('Mouth',0,1.417,.476);parents['Mouth']='Head'
E('hair',0,1.417,.476,.221,.107,.056)
E('milk',0,1.432,.501,.156,.046,.014)
bm,org=parts['Head']
E('cheek',0,1.583,.542,.212,.162,.181)
E('gold',0,1.933,-.014,1.162,.813,1.064,n=24)
C('gold',0,1.922,.05,1.206,.113,'y',24)
E('lemon',0,1.905,.189,1.21,.075,1.108,n=24)
E('gold',0,2.052,0,.18,.672,1.049)
for j in [-1,1]:E('lemon',j*.242,2.07,0,.09,.478,.922,j*.18)
R('ink',0,2.074,.534,.228,.165,.057,.024)
for i in range(3):B('lemon',(i-1)*.053,2.074,.568,.031,.099,.02,rot=.4)
for j in [-1,1]:
 part('ArmL' if j<0 else 'ArmR',j*.443,1.17,0)
 E('ivory',j*.487,1.077,.014,.312,.385,.355,-j*.19)
 C('mint',j*.508,.969,.024,.309,.073)
 side='L' if j<0 else 'R';part('Elbow'+side,j*.521,.938,.03);parents['Elbow'+side]='Arm'+side
 E('tan',j*.539,.866,.055,.219,.318,.236,-j*.115)
 R('leather',j*.55,.765,.086,.251,.119,.263,.044)
 R('pine',j*.553,.642,.113,.233,.191,.222,.08)
 R('coal',j*.657,.641,.113,.045,.109,.144,.02)
 for i in range(4):
  k='Tip'+side+str(i);part(k,j*.547,.591,.029+.056*i);parents[k]='Elbow'+side
  R('honey',j*.547,.525,.029+.056*i,.139,.177-.022*abs(i-2),.055,.027)
  R('leather',j*.547,.469,.029+.056*i,.141,.065,.056,.023)
 bm,org=parts['Elbow'+side]
 E('honey',j*.46,.617,.218,.125,.169,.116,-j*.41)
finish('salim')
part('Wrist')
C('denim',0,-.235,0,.152,.404,'y',24)
C('blue',0,-.11,0,.163,.181,'y',24)
for y in [-.176,-.107,-.069]:C('denim',0,y,0,.167,.012,'y',24)
R('ink',0,-.005,0,.181,.077,.149,.029)
R('gold',0,.007,0,.183,.04,.151,.019)
R('coal',.021,.005,.075,.081,.052,.019,.009)
for x in [-.02,0,.02]:R('lemon',.021+x,.005,.086,.012,.031,.003,.001,.32)
R('oak',0,.104,0,.176,.184,.099,.045)
R('pine',0,.114,.01,.183,.158,.102,.043)
R('leather',0,.105,-.038,.16,.148,.042,.019)
R('coal',0,.129,.052,.135,.075,.021,.01)
for i in range(4):
 x=(i-1.5)*.041
 R('rubber',x*.79,.13,.063,.025,.059,.009,.004)
 R('gold',x*.79,.142,.068,.019,.01,.003,.001)
 R('honey',x,.174,.034,.032,.031,.017,.007)
for j,(x,y,length,width) in enumerate([(-.063,.18,.14,.042),(-.02,.186,.153,.043),(.023,.182,.14,.041),(.063,.169,.115,.036),(-.083,.076,.151,.053)]):
 key=['Index','Middle','Ring','Little','Thumb'][j]
 prev='Wrist'
 for i,f in enumerate([.41,.32,.27]):
  name=key+str(i+1);z=-.027 if j==4 else 0
  part(name,x,y,z);parents[name]=prev;prev=name
  h=length*f;w=width*(1-i*.055)
  E("oak" if i else "pine",x,y,z,w*.985,w*.93,w*1.05,n=10)
  R('pine' if i<2 else 'leather',x,y+h*.5,z,w,h+.014,w*1.1,.016)
  R('honey' if i==0 else 'oak',x,y+h*.5,z+w*.412,w*.85,h*.83,w*.38,.008)
  R('hair',x,y+h*.5,z-w*.42,w*.85,h*.94,w*.31,.006)
  y+=h
finish('glove')
