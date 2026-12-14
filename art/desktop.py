import bpy as b
b.ops.wm.read_factory_settings(use_empty=True)
mats=[]
for name,col in [('Graphite',(.019,.032,.047)),('Alloy',(.32,.39,.44)),('Keys',(.09,.12,.14)),('Mint',(.05,.82,.49)),('Amber',(.98,.33,.04))]:
 m=b.data.materials.new(name);m.diffuse_color=(*col,1);m.metallic=.65 if name=='Alloy' else .15;m.roughness=.36;mats.append(m)
def part(x,y,z,w,h,d,c=0,r=.008):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
 o=b.context.object;o.scale=(w,d,h);o.data.materials.append(mats[c])
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  a=o.modifiers.new('Soft edges','BEVEL');a.width=r;a.segments=1 if r<.003 else 3
  b.ops.object.modifier_apply(modifier=a.name)
part(0,.409,0,1.02,.619,.074,0,.024)
part(0,.4,-.046,.83,.436,.052,2,.022)
part(0,.11,-.072,.13,.22,.057,1)
part(0,.016,0,.43,.03,.23,1)
part(.434,.128,.038,.035,.007,.003,3,0)
part(0,.03,.274,.737,.035,.237)
for j in range(4):
 for i in range(14):
  if j==3 and 3<i<10:continue
  part((i-6.5)*.05,.055,.19+j*.053,.342 if j==3 and i==3 else .044,.019,.043,4 if i==13 and j==2 else 2,.002)
  if i==3 and j==3:b.context.object.location.x=0
part(.467,.035,.274,.105,.065,.161,2,.03)
part(.467,.068,.242,.011,.01,.033,1)
part(-.626,.18,0,.165,.36,.415,0,.02)
for i in range(7):part(-.626,.08+i*.02,.209,.107,.009,.004,2,0)
part(-.626,.302,.209,.04,.014,.006,3,0)
b.ops.object.select_all(action='SELECT');b.ops.object.join()
b.ops.export_scene.gltf(filepath=__import__('os').path.abspath('models/desktop.glb'),export_format='GLB')
