bl_info = {"name":"Stroy Rally Gate","author":"Stroy Simulator","version":(1,0,0),
           "blender":(4,3,0),"category":"Add Mesh","location":"Add > Mesh"}
import bpy

class Gate(bpy.types.Operator):
    bl_idname = "mesh.stroy_gate"
    bl_label = "Stroy Rally Gate"
    bl_options = {'REGISTER','UNDO'}

    def execute(self,context):
        mats=[]
        for name,rgb in [('Graphite',(.014,.035,.065)),('Copper',(1,.23,.025)),
                         ('Ice',(.74,.93,1)),('Mint',(.01,.88,.54))]:
            mat=bpy.data.materials.new(name)
            mat.diffuse_color=(*rgb,1)
            mat.metallic=.44 if len(mats)<2 else .09
            mat.roughness=.29
            mats.append(mat)
        pieces=[]
        def part(i,x,y,z,w,d,h,r=.035):
            bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
            o=context.object
            o.scale=(w,d,h)
            bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
            if r:
                b=o.modifiers.new('Fillet','BEVEL')
                b.width=r
                b.segments=3
                b.harden_normals=True
                bpy.ops.object.modifier_apply(modifier=b.name)
            o.data.materials.append(mats[i])
            pieces.append(o)
        for side in [-1,1]:
            x=side*2.5
            part(0,x,0,.14,.74,.89,.28,.09)
            part(1,x,0,1.84,.35,.48,3.38)
            part(0,x,-.24,1.9,.26,.09,2.92)
            part(3,x,-.30,2,.09,.04,2.34,.014)
            for i in range(3):
                part(2,x,-.01,.43+i*.24,.39,.51,.09,.014)
        part(0,0,0,3.68,5.62,.57,.62,.09)
        part(3,0,-.3,3.45,5.23,.04,.05,.01)
        for i in range(24):
            for j in range(2):
                if (i+j)%2:
                    part(2,(i-11.5)*.205,-.29,3.61+j*.19,.205,.028,.19,0)
        bpy.ops.object.select_all(action='DESELECT')
        for o in pieces:o.select_set(True)
        context.view_layer.objects.active=pieces[0]
        bpy.ops.object.join()
        context.object.name='RallyGate'
        return {'FINISHED'}

def draw(self,context):
    self.layout.operator(Gate.bl_idname)

def register():
    bpy.utils.register_class(Gate)
    bpy.types.VIEW3D_MT_mesh_add.append(draw)

def unregister():
    bpy.types.VIEW3D_MT_mesh_add.remove(draw)
    bpy.utils.unregister_class(Gate)
