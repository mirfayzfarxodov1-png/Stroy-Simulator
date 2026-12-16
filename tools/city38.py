"""Blender 4.3. Usage from project root: blender -b -P tools/city38.py -- /path/to/source_glbs
See CITY38-LICENSE.txt. Resolve the UV palette to solid materials so the same
assets keep their colours in both WebGL and the software triangle renderer."""
import bpy, os, sys, math
from mathutils import Vector, Matrix
folder=sys.argv[sys.argv.index("--")+1]
def bake(name,output,size,vehicle=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(folder,name+'.glb'))
    scene=bpy.context.scene
    scene_objects=[o for o in scene.objects if o.type=='MESH']
    palette={}
    images={}
    index=0
    for o in sorted(scene_objects,key=lambda n:n.name):
        wheel=o.name.lower().startswith("wheel")
        mesh=o.data=o.data.copy()
        mat=mesh.materials[0]
        tex=next(node.image for node in mat.node_tree.nodes if node.type=='TEX_IMAGE')
        w,h=tex.size
        if tex.name not in images: images[tex.name]=tex.pixels[:]
        pixels=images[tex.name]
        uv=mesh.uv_layers.active.data
        faces=[]
        for f in mesh.polygons:
            u,v=sum((uv[i].uv for i in f.loop_indices),Vector((0,0)))/len(f.loop_indices)
            off=4*(int(v*h)%h*w+int(u*w)%w)
            rgb=tuple(round(c,3) for c in pixels[off:off+3])
            # Merge slight baked shading variations so one paint has one draw.
            if wheel:
                rgb=(.022,.027,.036) if max(rgb)<.37 else (.41,.46,.51) if max(rgb)<.7 else (.86,.86,.85)
            else:
                rgb=tuple(round(v**2.1,3) for v in rgb)
                if palette:
                    diff=lambda a:sum((v-w)**2 for v,w in zip(a,rgb))
                    close=min(palette,key=diff)
                    if diff(close)<.025 or len(palette)>=12:rgb=close
            faces.append(rgb)
            if rgb in palette:continue
            m=bpy.data.materials.new('enamel%02d'%len(palette))
            m.diffuse_color=(*rgb,1)
            m.roughness=.36 if max(rgb)>.15 else .62
            m.metallic=.21 if vehicle and max(rgb)>.2 else .04
            palette[rgb]=m
        mesh.materials.clear()
        for m in palette.values():mesh.materials.append(m)
        for f,rgb in zip(mesh.polygons,faces):f.material_index=list(palette).index(rgb)
        scale=Matrix.Diagonal((*size,1))
        M=scale @ o.matrix_world.copy()
        center=M @ (sum((Vector(b) for b in o.bound_box),Vector())/8) if wheel else Vector()
        mesh.transform(Matrix.Translation(-center)@M)
        o.parent=None
        o.matrix_world=Matrix.Translation(center)
        if wheel:
            o.name="Wheel"+str(index)
            index+=1
        bpy.context.view_layer.objects.active=o
        bpy.ops.object.select_all(action='DESELECT')
        o.select_set(True)
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.remove_doubles(threshold=.0001)
        bpy.ops.object.mode_set(mode='OBJECT')
        if vehicle:
            mod=o.modifiers.new("Rolled edges","BEVEL")
            mod.width=.009 if wheel else .014
            mod.segments=1 if wheel else 2
            mod.limit_method='ANGLE'
            mod.angle_limit=math.radians(42)
            mod.harden_normals=True
            bpy.ops.object.modifier_apply(modifier=mod.name)
            mod=o.modifiers.new("Weighted highlights","WEIGHTED_NORMAL")
            mod.keep_sharp=True
            bpy.ops.object.modifier_apply(modifier=mod.name)
    print(output,index,len(palette))
    if vehicle: assert index==4
    bpy.ops.export_scene.gltf(filepath=os.path.abspath("models/"+output+'.glb'),export_format='GLB',export_texcoords=False,export_tangents=False,export_cameras=False,export_lights=False)
for name,output in [('Taxi','taxi38'),('SuvLuxury','suv38'),('Delivery','delivery38')]:
    bake(name,output,(1.25,1.42,1.42))

for name,output,size in [('Office','office38',10),('Hotel','hotel38',7.5),('House','house38',8)]:
    bake(name,output,(size,size,size),False)
